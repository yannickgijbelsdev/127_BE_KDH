"""Accounts of visitors: two-step verification, sessions, photo, favourites and saved results."""
import base64
import io
import os
import sys
from pathlib import Path

os.environ.setdefault("JWT_SECRET_KEY", "test-only-key-that-is-long-enough-for-hs256")
os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pyotp
import pytest
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient
from PIL import Image

import accounts
import badges
import server

ME = {"email": "Ann@Example.com", "first_name": "Ann", "last_name": "Peeters", "username": "Ann.P", "password": "a-long-test-password"}
PATH = "/api/account"


class Clock:
    """The time codes are made with. Each code works once, so tests move on half a minute."""
    now = 1_800_000_000

    def time(self):
        return self.now


@pytest.fixture
def clock(monkeypatch):
    clock = Clock()
    monkeypatch.setattr(accounts, "time", clock)
    return clock


@pytest.fixture
def client(monkeypatch, clock):
    monkeypatch.setattr(server, "db", AsyncMongoMockClient()["test"])
    for limiter in (accounts.sign_in_limiter, accounts.password_limiter, accounts.account_password_limiter):
        limiter.failures.clear()
    for limiter in (accounts.signup_limiter, accounts.all_signups_limiter, accounts.photo_limiter,
                    badges.use_limiter, badges.share_limiter, badges.all_limiter):
        limiter.asked.clear()
    with TestClient(server.app, base_url="https://127.be") as c:
        yield c


def code(secret, clock):
    clock.now += 30
    return pyotp.TOTP(secret).at(clock.now)


def sign_up(client, clock, **change):
    """Makes an account and signs in for the first time, which is when the app is linked."""
    me = {**ME, **change}
    made = client.post(f"{PATH}/signup", json=me)
    assert made.status_code == 200, made.text
    start = client.post(f"{PATH}/signin", json={"login": me["email"], "password": me["password"]}).json()
    done = client.post(f"{PATH}/signin/setup", json={"setup": start["setup"], "code": code(start["secret"], clock)})
    assert done.status_code == 200, done.text
    return start["secret"], done.json()["recovery_codes"]


@pytest.fixture
def ann(client, clock):
    return sign_up(client, clock)


def sign_in(client, **extra):
    return client.post(f"{PATH}/signin", json={"login": ME["email"], "password": ME["password"], **extra})


def detail(r):
    return r.status_code, r.json()["detail"]


def test_nobody_gets_in_without_linking_an_app(client, clock):
    assert client.post(f"{PATH}/signup", json=ME).json() == {"ok": True}
    assert client.get(f"{PATH}/me").json() == {"account": None}
    start = sign_in(client).json()
    assert "account" not in start and client.get(f"{PATH}/me").json() == {"account": None}
    for _ in range(10):
        assert detail(client.post(f"{PATH}/signin/setup", json={"setup": start["setup"], "code": "000000"})) == (403, "wrong_code")
    assert detail(client.post(f"{PATH}/signin/setup", json={"setup": start["setup"], "code": code(start["secret"], clock)})) == (410, "expired")

    # Two setups at the same time: the first one wins, the other cannot replace the app
    one, two = sign_in(client).json(), sign_in(client).json()
    assert client.post(f"{PATH}/signin/setup", json={"setup": one["setup"], "code": code(one["secret"], clock)}).status_code == 200
    assert detail(client.post(f"{PATH}/signin/setup", json={"setup": two["setup"], "code": code(two["secret"], clock)})) == (410, "expired")
    assert detail(sign_in(client)) == (403, "code_needed")


def test_signing_up_again_before_the_first_sign_in(client, clock):
    client.post(f"{PATH}/signup", json=ME)
    old = sign_in(client).json()
    assert client.post(f"{PATH}/signup", json={**ME, "username": "ann2", "password": "another-long-password"}).status_code == 200
    assert detail(sign_in(client)) == (403, "wrong_password")
    assert detail(client.post(f"{PATH}/signin/setup", json={"setup": old["setup"], "code": code(old["secret"], clock)})) == (410, "expired")
    sign_up(client, clock, email="bob@example.com")  # the first user name is free again
    assert client.post(f"{PATH}/signup", json={**ME, "username": "ann.p"}).json() == {"detail": "username_taken"}
    assert "setup" in sign_in(client, login="ann2", password="another-long-password").json()


def test_an_unused_account_ends_after_a_week(client, clock, monkeypatch):
    client.post(f"{PATH}/signup", json=ME)
    later = accounts.now() + accounts.timedelta(days=8)
    monkeypatch.setattr(accounts, "now", lambda: later)
    assert detail(sign_in(client)) == (403, "wrong_password")
    sign_up(client, clock, email="bob@example.com")
    monkeypatch.setattr(accounts, "now", lambda: later + accounts.timedelta(days=8))
    assert detail(sign_in(client, login="bob@example.com")) == (403, "code_needed")  # in use, so it stays


@pytest.mark.parametrize("change", [
    {"first_name": " "}, {"last_name": ""}, {"username": "ab"}, {"username": "ann@example.com"}, {"username": "ann p"},
    {"email": "ann"}, {"password": "short"},
])
def test_sign_ups_that_are_refused(client, change):
    assert client.post(f"{PATH}/signup", json={**ME, **change}).status_code == 422


def test_user_names(client, ann, clock):
    assert sign_in(client, login="ANN.p", code=code(ann[0], clock)).status_code == 200
    client.cookies.clear()
    assert detail(client.post(f"{PATH}/signup", json={**ME, "email": "bob@example.com"})) == (409, "username_taken")
    sign_up(client, clock, email="bob@example.com", username="bob")
    new = {"first_name": " Bob ", "last_name": "De  Smet", "username": "ann.P"}
    assert detail(client.put(f"{PATH}/profile", json=new)) == (409, "username_taken")
    assert client.put(f"{PATH}/profile", json={**new, "username": "Bobby"}).json()["name"] == "Bob De Smet"
    assert detail(sign_in(client, login="bob")) == (403, "wrong_password")
    assert detail(sign_in(client, login="bobby")) == (403, "code_needed")


def test_an_account_from_before_user_names(client, ann, clock):
    import asyncio
    asyncio.run(server.db.accounts.update_one({"_id": "ann@example.com"}, {"$set": {"name": "Ann P"}, "$unset": {"username": "", "first_name": "", "last_name": ""}}))
    asyncio.run(server.db.account_usernames.delete_many({}))
    me = sign_in(client, code=code(ann[0], clock)).json()["account"]
    assert me["name"] == "Ann P" and me["username"] is None
    assert client.put(f"{PATH}/profile", json={k: ME[k] for k in ("first_name", "last_name", "username")}).json()["username"] == "Ann.P"
    assert client.get(f"{PATH}/me").json()["account"]["name"] == "Ann Peeters"


def test_signing_up_signs_in(client, ann):
    me = client.get(f"{PATH}/me")
    assert me.json()["account"]["email"] == "ann@example.com"
    assert me.headers["cache-control"] == "no-store"
    assert "password" not in me.text and ann[0] not in me.text
    assert detail(client.post(f"{PATH}/signup", json=ME)) == (409, "exists")


def test_session_cookie_is_closed_off(client, clock):
    secret, _ = sign_up(client, clock)
    cookies = sign_in(client, code=code(secret, clock)).headers.get_list("set-cookie")
    session = next(c for c in cookies if c.startswith(accounts.COOKIE + "="))
    assert "HttpOnly" in session and "Secure" in session and "SameSite=strict" in session


def test_password_alone_is_not_enough(client, ann, clock):
    client.cookies.clear()
    assert detail(sign_in(client)) == (403, "code_needed")
    assert detail(sign_in(client, code="000000")) == (403, "wrong_code")
    assert client.get(f"{PATH}/me").json() == {"account": None}
    assert sign_in(client, code=code(ann[0], clock)).status_code == 200


def test_a_code_works_once(client, ann, clock):
    c = code(ann[0], clock)
    assert sign_in(client, code=c).status_code == 200
    assert detail(sign_in(client, code=c)) == (403, "wrong_code")


def test_a_recovery_code_works_once(client, ann):
    typed = ann[1][0].upper().replace("-", " ")
    assert sign_in(client, code=typed).json()["account"]["recovery_codes_left"] == accounts.RECOVERY_CODES - 1
    assert detail(sign_in(client, code=typed)) == (403, "wrong_code")


def test_guessing_stops(client, ann, clock):
    answers = [sign_in(client, code="000000").status_code for _ in range(11)]
    assert answers == [403] * 10 + [429]
    assert sign_in(client, code=code(ann[0], clock)).status_code == 429


def test_a_stranger_cannot_lock_someone_out(client, ann, clock):
    login = {"login": ME["email"], "password": "a wrong password"}
    there = {"X-Forwarded-For": "203.0.113.9"}
    answers = [client.post(f"{PATH}/signin", json=login, headers=there).status_code for _ in range(11)]
    assert answers == [403] * 10 + [429]
    assert sign_in(client, code=code(ann[0], clock)).status_code == 200


def test_changing_address_does_not_help_guessing(client, ann):
    login = {"login": ME["email"], "password": "a wrong password"}
    for _ in range(accounts.account_password_limiter.max_failures):
        accounts.account_password_limiter.fail(ME["email"].lower())
    assert client.post(f"{PATH}/signin", json=login, headers={"X-Forwarded-For": "203.0.113.10"}).status_code == 429


def test_saved_results_have_a_limit_together(client, ann, monkeypatch):
    monkeypatch.setattr(accounts, "MAX_ALL_RESULTS_BYTES", 1500)
    body = {"tool": "vat", "title": "x", "blocks": [{"kind": "text", "value": "y" * 900}]}
    assert client.post(f"{PATH}/results", json=body).status_code == 200
    assert detail(client.post(f"{PATH}/results", json=body)) == (409, "full")


def test_a_photo_with_too_many_pixels_is_refused():
    out = io.BytesIO()
    Image.new("1", (3000, 2000)).save(out, "PNG")
    with pytest.raises(ValueError):
        accounts.open_photo(out.getvalue())


def test_signing_out_ends_the_session(client, ann):
    old = client.cookies.get(accounts.COOKIE)
    client.post(f"{PATH}/signout")
    assert client.get(f"{PATH}/me").json() == {"account": None}
    client.cookies.clear()
    assert client.get(f"{PATH}/results", headers={"Cookie": f"{accounts.COOKIE}={old}"}).status_code == 401


def test_everything_needs_a_session(client):
    open_paths = {"signup", "signin", "signin/setup", "signout", "reset", "me"}
    for path, methods in server.app.openapi()["paths"].items():
        if not path.startswith(PATH + "/") or path[len(PATH) + 1:] in open_paths:
            continue
        for method in methods:
            assert client.request(method, path.replace("{", "").replace("}", "")).status_code == 401, (method, path)


def test_reset_needs_both_the_app_and_a_recovery_code(client, ann, clock):
    secret, recovery = ann
    body = {"login": ME["email"], "password": "another-long-password"}
    assert detail(client.post(f"{PATH}/reset", json={**body, "recovery_code": recovery[0], "code": "000000"})) == (403, "wrong_reset")
    assert detail(client.post(f"{PATH}/reset", json={**body, "recovery_code": "aaaa-aaaa-aaaa-aaaa", "code": code(secret, clock)})) == (403, "wrong_reset")
    old = client.cookies.get(accounts.COOKIE)
    assert client.post(f"{PATH}/reset", json={**body, "recovery_code": recovery[0], "code": code(secret, clock)}).status_code == 200
    client.cookies.clear()
    assert client.get(f"{PATH}/export", headers={"Cookie": f"{accounts.COOKIE}={old}"}).status_code == 401
    assert detail(sign_in(client, code=code(secret, clock))) == (403, "wrong_password")
    assert client.post(f"{PATH}/signin", json={"login": ME["email"], "password": "another-long-password", "code": code(secret, clock)}).status_code == 200


def test_changing_the_password_and_the_app_ends_other_sessions(client, ann, clock):
    secret, _ = ann
    other = client.cookies.get(accounts.COOKIE)
    sign_in(client, code=code(secret, clock))
    signed_in = lambda token: client.get(f"{PATH}/export", headers={"Cookie": f"{accounts.COOKIE}={token}"}).status_code == 200
    mine = client.cookies.get(accounts.COOKIE)
    proof = {"password": ME["password"], "code": code(secret, clock)}
    assert client.put(f"{PATH}/password", json={**proof, "code": "000000", "new_password": "another-long-password"}).status_code == 403
    assert client.put(f"{PATH}/password", json={**proof, "new_password": "another-long-password"}).status_code == 200
    client.cookies.clear()
    assert signed_in(mine) and not signed_in(other)
    client.cookies.set(accounts.COOKIE, mine)
    new = client.post(f"{PATH}/app", json={"password": "another-long-password", "code": code(secret, clock)}).json()["secret"]
    assert client.post(f"{PATH}/app/confirm", json={"code": code(new, clock)}).status_code == 200
    late = {"login": ME["email"], "password": "another-long-password"}
    assert client.post(f"{PATH}/signin", json={**late, "code": code(secret, clock)}).status_code == 403
    assert client.post(f"{PATH}/signin", json={**late, "code": code(new, clock)}).status_code == 200


def photo(size=(900, 500), kind="JPEG", **save):
    out = io.BytesIO()
    Image.new("RGB", size, "red").save(out, kind, **save)
    return out.getvalue()


def test_photo_is_drawn_again(client, ann):
    exif = Image.Exif()
    exif[0x010E] = "taken at home"
    assert client.get(f"{PATH}/photo").status_code == 404
    version = client.put(f"{PATH}/photo", content=photo(exif=exif)).json()["photo"]
    assert client.get(f"{PATH}/me").json()["account"]["photo"] == version
    r = client.get(f"{PATH}/photo")
    assert r.headers["content-type"] == "image/jpeg" and b"taken at home" not in r.content
    assert Image.open(io.BytesIO(r.content)).size == (256, 256)
    assert client.put(f"{PATH}/photo", content=b"<svg onload=alert(1)>").status_code == 422
    assert client.put(f"{PATH}/photo", content=photo(kind="GIF")).status_code == 422
    assert client.put(f"{PATH}/photo", content=b"x" * 1_000_000).status_code == 413
    client.delete(f"{PATH}/photo")
    assert client.get(f"{PATH}/photo").status_code == 404


def test_favorites(client, ann):
    for tool in ("qr-code", "timer", "qr-code"):
        assert client.put(f"{PATH}/favorites/{tool}").status_code == 200
    assert client.put(f"{PATH}/favorites/No$good").status_code == 422
    client.delete(f"{PATH}/favorites/timer")
    assert client.get(f"{PATH}/me").json()["account"]["favorites"] == ["qr-code"]


RESULT = {
    "tool": "vat-calculator", "title": "Offerte",
    "blocks": [{"kind": "input", "label": "Bedrag", "value": "100"}, {"kind": "text", "value": "€ 121,00"},
               {"kind": "image", "value": accounts.PNG + base64.b64encode(b"png").decode()}],
    "controls": [{"key": "vat-amount", "value": "100"}, {"key": "vat-dir/0", "on": True}],
}


def test_results(client, ann, clock):
    saved = client.post(f"{PATH}/results", json=RESULT).json()
    assert saved["preview"] == "Bedrag: 100 · € 121,00"
    assert saved.pop("new_badges") == ["saved-1"] and saved.pop("level")["level"] == 1
    assert client.get(f"{PATH}/results").json()["results"] == [saved]
    client.put(f"{PATH}/results/{saved['id']}", json={"title": "Factuur"})
    one = client.get(f"{PATH}/results/{saved['id']}").json()
    assert one["title"] == "Factuur" and one["blocks"][2]["value"].startswith("data:image/png") and one["controls"][1]["on"] is True

    # Somebody else sees and changes nothing
    client.cookies.clear()
    sign_up(client, clock, email="bob@example.com", username="bob")
    assert client.get(f"{PATH}/results").json() == {"results": []}
    for method, body in (("GET", None), ("PUT", {"title": "x"}), ("DELETE", None)):
        assert client.request(method, f"{PATH}/results/{saved['id']}", json=body).status_code == 404


@pytest.mark.parametrize("change", [
    {"tool": "../x"}, {"title": ""}, {"blocks": []},
    {"blocks": [{"kind": "image", "value": "https://elsewhere.example/a.png"}]},
    {"blocks": [{"kind": "image", "value": "data:image/svg+xml;base64,AAAA"}]},
    {"blocks": [{"kind": "text", "value": "x" * 500_000}]},
])
def test_results_that_are_refused(client, ann, change):
    assert client.post(f"{PATH}/results", json={**RESULT, **change}).status_code == 422


def test_export_and_delete(client, ann, clock):
    client.post(f"{PATH}/results", json=RESULT)
    out = client.get(f"{PATH}/export")
    assert out.json()["results"][0]["title"] == "Offerte" and ann[0] not in out.text
    assert client.post(f"{PATH}/delete", json={"password": ME["password"], "code": "000000"}).status_code == 403
    assert client.post(f"{PATH}/delete", json={"password": ME["password"], "code": code(ann[0], clock)}).status_code == 200
    assert client.get(f"{PATH}/me").json() == {"account": None}
    assert detail(sign_in(client)) == (403, "wrong_password")


def act(client, tool, what="used"):
    return client.post(f"{PATH}/activity", json={"tool": tool, "what": what})


def badge(client, kind):
    return next(b for b in client.get(f"{PATH}/badges").json()["badges"] if b["kind"] == kind)


def test_badges_for_using_tools(client, ann, monkeypatch):
    assert [act(client, "timer").json()["new_badges"] for _ in range(3)] == [[], [], []]
    assert badge(client, "uses")["value"] == 1  # clicking on is one use

    monkeypatch.setattr(badges, "use_limiter", accounts.Limiter(1000, 1))
    new = [act(client, "timer").json()["new_badges"] for _ in range(9)]
    assert new[:-1] == [[]] * 8 and new[-1] == ["uses-1", "fan-1"]
    assert act(client, "timer").json()["new_badges"] == []  # given once
    for tool in ("a", "b", "c"):
        act(client, tool)
    assert act(client, "d").json()["new_badges"] == ["tools-1"]
    assert badge(client, "fan")["earned"][0] and badge(client, "fan")["earned"][1:] == [None, None]
    assert client.get(f"{PATH}/badges").json()["most_used"][0] == {"tool": "timer", "uses": 11, "shares": 0}


def test_badges_for_sharing_and_days(client, ann, monkeypatch):
    assert act(client, "timer", "shared").json()["new_badges"] == ["shares-1"]
    act(client, "timer", "shared")
    assert badge(client, "shares")["value"] == 1  # once a day per tool
    for n, day in enumerate(("2026-12-22", "2026-12-22", "2026-12-23", "2026-12-27")):
        monkeypatch.setattr(badges, "today", lambda: day)
        last = act(client, f"tool-{n}").json()["new_badges"]
    assert last == ["days-1"] and badge(client, "days")["value"] == 3


def test_level_from_badges(client, ann):
    me = lambda: client.get(f"{PATH}/me").json()["account"]["level"]  # noqa: E731
    assert me() == {"level": 0, "badges": 0, "next": 1}
    assert act(client, "timer", "shared").json()["level"] == me() == {"level": 1, "badges": 1, "next": 4}
    assert client.get(f"{PATH}/badges").json()["level"] == me()


@pytest.mark.parametrize("have, level, following", [(0, 0, 1), (3, 1, 4), (4, 2, 8), (7, 2, 8), (8, 3, 13), (12, 3, 13), (13, 4, None), (18, 4, None)])
def test_level_limits(have, level, following):
    assert badges.level({"badges": {str(n): "" for n in range(have)}}) == {"level": level, "badges": have, "next": following}


def test_badges_stay_and_are_private(client, ann, clock):
    saved = client.post(f"{PATH}/results", json=RESULT).json()
    client.delete(f"{PATH}/results/{saved['id']}")
    assert badge(client, "saved")["value"] == 0 and badge(client, "saved")["earned"][0]
    act(client, "timer")
    assert client.get(f"{PATH}/export").json()["activity"]["uses"] == {"timer": 1}
    assert act(client, "a.b").status_code == act(client, "$x").status_code == act(client, "timer", "won").status_code == 422
    client.cookies.clear()
    assert act(client, "timer").status_code == client.get(f"{PATH}/badges").status_code == 401
    sign_up(client, clock, email="bob@example.com", username="bob")
    assert badge(client, "uses")["value"] == 0

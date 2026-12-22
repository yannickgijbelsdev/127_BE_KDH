"""Wishlists: the key, the top 3, photos, and gifts that are taken without telling the owner."""
import asyncio
import io
from datetime import datetime, timedelta, timezone

import pytest
from PIL import Image

import accounts
import wishlists
from test_accounts import ME, client, clock, code, detail, server, sign_in, sign_up  # noqa: F401 (fixtures)

PATH = "/api/wishlists"


@pytest.fixture(autouse=True)
def no_limits():
    for limiter in (wishlists.new_list_limiter, wishlists.all_new_lists_limiter, wishlists.photo_limiter, wishlists.all_photos_limiter, wishlists.claim_limiter):
        limiter.asked.clear()


class Owner:
    def __init__(self, client, title="Kerst"):
        made = client.post(PATH, json={"title": title}).json()
        self.client, self.id, self.key = client, made["list"]["id"], {"X-List-Key": made["key"]}
        self.path = f"{PATH}/{self.id}"

    def ask(self, method, path="", **kw):
        return self.client.request(method, self.path + path, headers=self.key, **kw)

    def add(self, name, **more):
        r = self.ask("POST", "/items", json={"name": name, **more})
        assert r.status_code == 200, r.text
        return r.json()["item"]


@pytest.fixture
def owner(client):
    return Owner(client)


def png(size=(1600, 900), mode="RGB"):
    out = io.BytesIO()
    Image.new(mode, size, "red").save(out, "PNG")
    return out.getvalue()


def test_only_the_key_can_change_a_list(client, owner):
    item = owner.add("Lego", link="https://shop.example/lego?a=1", price="€ 40")
    assert owner.ask("GET").json()["mine"] is True
    assert client.get(owner.path).json()["mine"] is False
    for method, path, body in (
        ("PUT", "", {"title": "x"}), ("DELETE", "", None), ("POST", "/items", {"name": "x"}), ("PUT", f"/items/{item}", {"name": "x"}),
        ("DELETE", f"/items/{item}", None), ("PUT", "/top", {"top": []}), ("PUT", f"/items/{item}/photo", None), ("DELETE", f"/items/{item}/photo", None),
        ("POST", "/account", None),
    ):
        for headers in ({}, {"X-List-Key": "wrong"}):
            assert detail(client.request(method, owner.path + path, json=body, headers=headers)) == (403, "not_yours"), (method, path)
    assert "key" not in client.get(owner.path).json()
    assert client.get(f"{PATH}/nothing").status_code == 404


def test_change_and_delete(client, owner):
    item = owner.add("Lego")
    assert owner.ask("PUT", json={"title": " Mijn lijst ", "note": "Dank je"}).json()["title"] == "Mijn lijst"
    assert owner.ask("PUT", f"/items/{item}", json={"name": "Duplo", "note": "groot"}).json()["items"][0]["name"] == "Duplo"
    assert owner.ask("PUT", "/items/nothing", json={"name": "x"}).status_code == 404
    assert owner.ask("DELETE").status_code == 200
    assert owner.ask("GET").status_code == 404


@pytest.mark.parametrize("link", ["javascript:alert(1)", "data:text/html,x", "shop.example", "https://", "ftp://x.be/a"])
def test_only_web_addresses(owner, link):
    assert owner.ask("POST", "/items", json={"name": "x", "link": link}).status_code == 422


def test_top_three(owner):
    a, b, c, d = (owner.add(n) for n in "abcd")
    assert owner.ask("PUT", "/top", json={"top": [c, a, d]}).json()["top"] == [c, a, d]
    assert owner.ask("PUT", "/top", json={"top": [a, b, c, d]}).status_code == 422
    assert owner.ask("PUT", "/top", json={"top": [a, a]}).status_code == 422
    assert owner.ask("PUT", "/top", json={"top": ["nothing"]}).status_code == 404
    assert owner.ask("DELETE", f"/items/{a}").json()["top"] == [c, d]


def test_photo(client, owner):
    item = owner.add("Lego")
    photo = owner.ask("PUT", f"/items/{item}/photo", content=png()).json()["items"][0]["photo"]
    r = client.get(f"{owner.path}/photos/{photo}")
    assert r.headers["content-type"] == "image/jpeg" and Image.open(io.BytesIO(r.content)).size == (800, 450)
    # Only through its own list
    assert client.get(f"{Owner(client).path}/photos/{photo}").status_code == 404
    second = owner.ask("PUT", f"/items/{item}/photo", content=png((50, 50), "RGBA")).json()["items"][0]["photo"]
    assert client.get(f"{owner.path}/photos/{photo}").status_code == 404
    assert detail(owner.ask("PUT", f"/items/{item}/photo", content=b"<svg/>")) == (422, "not_a_photo")
    assert detail(owner.ask("PUT", f"/items/{item}/photo", content=b"x" * (accounts.MAX_PHOTO_BYTES + 1))) == (413, "too_large")
    owner.ask("DELETE", f"/items/{item}")
    assert client.get(f"{owner.path}/photos/{second}").status_code == 404


def test_a_gift_is_taken_once_and_the_owner_is_not_told(client, owner):
    item = owner.add("Lego")
    before = owner.ask("GET").json()
    took = client.post(f"{owner.path}/items/{item}/claim", json={"name": "Oma"})
    assert took.json()["list"]["items"][0]["taken"] == {"by": "Oma"}
    assert took.json()["token"] not in client.get(owner.path).text
    assert detail(client.post(f"{owner.path}/items/{item}/claim", json={"name": "Opa"})) == (409, "taken")
    assert {**owner.ask("GET").json(), "expires_at": before["expires_at"]} == before
    assert "Oma" not in owner.ask("PUT", f"/items/{item}", json={"name": "Lego"}).text
    assert detail(owner.ask("POST", f"/items/{item}/claim", json={})) == (403, "own_list")
    assert detail(client.post(f"{owner.path}/items/{item}/unclaim", json={"token": "wrong"})) == (403, "not_yours")
    free = client.post(f"{owner.path}/items/{item}/unclaim", json={"token": took.json()["token"]})
    assert free.json()["items"][0]["taken"] is None


def test_a_taken_gift_stays_visible_to_who_gives_it(client, owner):
    kept, free = owner.add("Lego"), owner.add("Boek")
    token = client.post(f"{owner.path}/items/{kept}/claim", json={}).json()["token"]
    for item in (kept, free):
        assert owner.ask("DELETE", f"/items/{item}").status_code == 200
    assert owner.ask("GET").json()["items"] == []
    [left] = client.get(owner.path).json()["items"]
    assert left["id"] == kept and left["removed"] is True
    assert client.post(f"{owner.path}/items/{kept}/unclaim", json={"token": token}).json()["items"] == []


def test_not_too_many_gifts(owner, monkeypatch):
    monkeypatch.setattr(wishlists, "MAX_ITEMS", 2)
    owner.add("a"), owner.add("b")
    assert detail(owner.ask("POST", "/items", json={"name": "c"})) == (409, "full")


def test_lists_in_an_account(client, clock):
    before = Owner(client, "Voor het aanmelden")
    assert detail(before.ask("POST", "/account")) == (401, "signed_out")
    assert client.get(PATH).json() == {"lists": []}
    secret, _ = sign_up(client, clock)
    made = Owner(client, "Aangemeld")
    assert before.ask("POST", "/account").json()["in_account"] is True
    assert {x["title"] for x in client.get(PATH).json()["lists"]} == {"Voor het aanmelden", "Aangemeld"}
    # Without the key, from another device
    assert client.get(made.path).json()["mine"] is True
    item = client.post(f"{made.path}/items", json={"name": "Lego"}).json()["item"]
    photo = client.put(f"{made.path}/items/{item}/photo", content=png()).json()["items"][0]["photo"]
    assert len(client.get("/api/account/export").json()["wishlists"]) == 2

    client.cookies.clear()
    sign_up(client, clock, email="bob@example.com", username="bob")
    assert client.get(made.path).json()["mine"] is False
    assert detail(client.delete(made.path)) == (403, "not_yours")
    assert detail(made.ask("POST", "/account")) == (403, "not_yours")

    client.cookies.clear()
    assert sign_in(client, code=code(secret, clock)).status_code == 200
    assert client.post("/api/account/delete", json={"password": ME["password"], "code": code(secret, clock)}).status_code == 200
    assert client.get(made.path).status_code == 404
    assert client.get(f"{made.path}/photos/{photo}").status_code == 404


def days_left(shown):
    return round((datetime.fromisoformat(shown["expires_at"]) - datetime.now(timezone.utc)) / timedelta(days=1))


def stored(work):
    """Runs something on the database itself, for what a visitor cannot do."""
    return asyncio.run(work(server.db))


def age(list_id, days):
    async def work(db):
        until = {"$set": {"expires_at": datetime.now(timezone.utc) + timedelta(days=days)}}
        await db.wishlists.update_one({"_id": list_id}, until)
        await db.wishlist_photos.update_many({"list": list_id}, until)
    stored(work)


def photo_days(list_id):
    async def work(db):
        return [p["expires_at"] async for p in db.wishlist_photos.find({"list": list_id})]
    return [round((wishlists.in_utc(d) - datetime.now(timezone.utc)) / timedelta(days=1)) for d in stored(work)]


def test_the_owner_sees_how_long_the_link_works(client, owner):
    item = owner.add("Lego")
    owner.ask("PUT", f"/items/{item}/photo", content=png())
    age(owner.id, 10)
    # Someone else who looks changes nothing, and is not told
    assert "expires_at" not in client.get(owner.path).json()
    assert days_left(owner.ask("PUT", json={"title": "Kerst"}).json()) == 10
    opened = owner.ask("GET").json()
    assert (days_left(opened), opened["keep_years"], photo_days(owner.id)) == (365, 1, [365])


def test_a_list_in_an_account_is_kept_longer(client, clock, owner):
    item = owner.add("Lego")
    owner.ask("PUT", f"/items/{item}/photo", content=png())
    sign_up(client, clock)
    kept = owner.ask("POST", "/account").json()
    assert (days_left(kept), kept["keep_years"], photo_days(owner.id)) == (730, 2, [730])
    made = client.post(PATH, json={"title": "Aangemeld"}).json()["list"]
    assert (days_left(made), made["keep_years"]) == (730, 2)
    # Also when it is opened with the key, without signing in
    client.cookies.clear()
    age(owner.id, 10)
    assert days_left(owner.ask("GET").json()) == 730


def test_older_lists_in_accounts_get_their_second_year_once(client, clock, owner):
    sign_up(client, clock)
    old = client.post(PATH, json={"title": "Oud"}).json()["list"]["id"]
    for each in (old, owner.id):
        age(each, 100)

    async def work(db):
        await db.wishlists.update_many({}, {"$unset": {"longer": ""}})
        await wishlists.keep_account_lists_longer(db)
        await wishlists.keep_account_lists_longer(db)
        return {d["_id"]: round((wishlists.in_utc(d["expires_at"]) - datetime.now(timezone.utc)) / timedelta(days=1)) async for d in db.wishlists.find({})}
    assert stored(work) == {old: 465, owner.id: 100}

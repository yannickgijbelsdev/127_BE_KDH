"""The Autosoft domain passes questions about accounts on to 127.be. Here both sites run next to each other."""
import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

from test_accounts import ME, PATH, RESULT, client, clock, code, photo, sign_up  # noqa: F401
import server
import shared_accounts


class Spy(httpx.AsyncBaseTransport):
    """Hands the question to the site 127.be in this same test, and remembers it."""

    def __init__(self):
        self.asked = []
        self.home = httpx.ASGITransport(app=server.app)
        self.down = False

    async def handle_async_request(self, request):
        self.asked.append(request)
        if self.down:
            raise httpx.ConnectError("down")
        return await self.home.handle_async_request(request)


@pytest.fixture
def spy():
    return Spy()


@pytest.fixture
def ascit(client, spy):  # noqa: F811
    site = FastAPI()

    @site.get("/api/wishlists/{list_id}")
    async def local(list_id: str):
        return {"local": list_id}

    @site.get("/api/admin/me")
    async def admin():
        return {"autosoft": True}

    async def made_here(list_id):
        return list_id == "old-list"

    site.add_middleware(shared_accounts.SharedAccounts, site="ascit.koodh.com", has_wishlist=made_here, transport=spy)
    with TestClient(site, base_url="https://ascit.koodh.com") as c:
        yield c


def test_one_account_on_both_sites(client, ascit, clock):  # noqa: F811
    secret = sign_up(client, clock)[0]
    signed_in = ascit.post(f"{PATH}/signin", json={"login": ME["email"], "password": ME["password"], "code": code(secret, clock)})
    assert signed_in.status_code == 200
    cookies = signed_in.headers.get_list("set-cookie")
    assert len(cookies) == 2 and not any("domain" in c.lower() for c in cookies)
    assert "HttpOnly" in cookies[0] and all("Secure" in c and "samesite=strict" in c.lower() for c in cookies)

    assert ascit.post(f"{PATH}/results", json=RESULT).json()["new_badges"] == ["saved-1"]
    assert client.get(f"{PATH}/results").json()["results"][0]["title"] == "Offerte"
    assert ascit.put(f"{PATH}/photo", content=photo()).status_code == 200
    shown = ascit.get(f"{PATH}/photo?v=1")
    assert shown.headers["content-type"] == "image/jpeg" and shown.headers["x-content-type-options"] == "nosniff"
    made = ascit.post("/api/wishlists", json={"title": "Kerst"})
    assert made.status_code == 200 and len(client.get("/api/wishlists").json()["lists"]) == 1

    # Signing out here leaves the other site alone
    ascit.post(f"{PATH}/signout")
    assert ascit.get(f"{PATH}/me").json() == {"account": None}
    assert client.get(f"{PATH}/me").json()["account"]["name"] == "Ann Peeters"


def test_a_session_is_not_remembered_for_the_next_visitor(client, ascit, clock, spy):  # noqa: F811
    secret = sign_up(client, clock)[0]
    ascit.post(f"{PATH}/signin", json={"login": ME["email"], "password": ME["password"], "code": code(secret, clock)})
    ascit.cookies.clear()
    assert ascit.get(f"{PATH}/me").json() == {"account": None}
    assert "cookie" not in spy.asked[-1].headers


def test_only_what_is_needed_is_passed_on(ascit, spy):
    ascit.get(f"{PATH}/me", headers={"Authorization": "Bearer autosoft", "Cookie": "other=1; k_signed_in=1"})
    asked = spy.asked[-1]
    assert asked.url.host == "ascit.koodh.com" and asked.headers["host"] == asked.extensions["sni_hostname"] == "127.be"
    assert "authorization" not in asked.headers and asked.headers["cookie"] == "k_signed_in=1"
    spy.asked.clear()
    assert ascit.get("/api/admin/me").json() == {"autosoft": True}
    assert ascit.get("/api/wishlists/old-list").json() == {"local": "old-list"}
    assert ascit.post(f"{PATH}/signout", headers={"Origin": "https://koodh.com"}).status_code == 403
    assert ascit.put(f"{PATH}/photo", content=b"x" * 1_000_001).status_code == 413
    assert ascit.patch(f"{PATH}/name").status_code == 405
    assert not spy.asked
    assert ascit.post(f"{PATH}/signout", headers={"Origin": "https://ascit.koodh.com"}).status_code == 200


def test_when_127_does_not_answer(ascit, spy):
    spy.down = True
    r = ascit.get(f"{PATH}/me")
    assert r.status_code == 502 and r.json() == {"detail": "failed"}

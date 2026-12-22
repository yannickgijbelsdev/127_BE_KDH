"""Security regression tests. Run from backend/: pytest tests (needs requirements-dev.txt)."""
import os
import subprocess
import sys
from pathlib import Path

os.environ.update(
    JWT_SECRET_KEY="test-only-key-that-is-long-enough-for-hs256",
    MONGO_URL="mongodb://localhost:27017",
    DB_NAME="test",
    ADMIN_SETUP_TOKEN="setup-code",
    CORS_ORIGINS="*",
)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pyotp
import pytest
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

import server

ADMIN = {"email": "admin@example.com", "username": "admin", "password": "a-long-test-password"}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(server, "db", AsyncMongoMockClient()["test"])
    monkeypatch.setattr(server, "ADMIN_SETUP_TOKEN", "setup-code")
    server.login_limiter.failures.clear()
    server.setup_limiter.failures.clear()
    with TestClient(server.app) as c:
        yield c


@pytest.fixture
def auth(client):
    assert client.post("/api/admin/setup", json={**ADMIN, "setup_token": "setup-code"}).status_code == 200
    return login(client)


def login(client, password=ADMIN["password"], **extra):
    r = client.post("/api/admin/login", json={"email": ADMIN["email"], "password": password, **extra})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_setup_needs_the_server_side_code(client, monkeypatch):
    assert client.post("/api/admin/setup", json=ADMIN).status_code == 403
    assert client.post("/api/admin/setup", json={**ADMIN, "setup_token": "wrong"}).status_code == 403
    monkeypatch.setattr(server, "ADMIN_SETUP_TOKEN", "")
    assert client.post("/api/admin/setup", json={**ADMIN, "setup_token": ""}).status_code == 403
    assert client.get("/api/admin/needs-setup").json() == {"needs_setup": True}


def test_setup_closes_after_first_admin(client, auth):
    r = client.post("/api/admin/setup", json={**ADMIN, "email": "b@example.com", "setup_token": "setup-code"})
    assert r.status_code == 400


@pytest.mark.parametrize("method,path", [
    ("post", "/api/admin/2fa-setup"), ("get", "/api/admin/2fa-qr-code"),
    ("post", "/api/admin/2fa-login"), ("get", "/api/admin/2fa-setup-status"),
    ("get", "/api/tools"), ("get", "/api/admin/tools"), ("get", "/api/admin/analytics/stats"),
    ("get", "/api/admin/feedback"), ("get", "/api/admin/tool-suggestions"),
    ("post", "/api/status"), ("get", "/api/pexels/photos?query=a"),
])
def test_removed_public_endpoints(client, method, path):
    assert getattr(client, method)(path).status_code == 404


def test_admin_routes_need_a_token(client):
    for path in server.app.openapi()["paths"]:
        if "/admin/" not in path and "/autosoft/" not in path:
            continue
        if path in ("/api/admin/login", "/api/admin/setup", "/api/admin/needs-setup",
                    "/api/autosoft/device-info/{identifier}"):
            continue
        for method in server.app.openapi()["paths"][path]:
            r = client.request(method, path.replace("{", "").replace("}", ""), json={})
            assert r.status_code in (401, 403), (method, path, r.status_code)


def test_login_is_limited_after_failures(client, auth):
    bad = {"email": ADMIN["email"], "password": "wrong"}
    codes = [client.post("/api/admin/login", json=bad).status_code for _ in range(11)]
    assert codes == [401] * 10 + [429]


def test_2fa_login(client, auth):
    uid = client.get("/api/admin/me", headers=auth).json()["id"]
    secret = client.post(f"/api/admin/users/{uid}/enable-2fa", headers=auth).json()["secret"]
    body = {"email": ADMIN["email"], "password": ADMIN["password"]}
    assert client.post("/api/admin/login", json=body).json()["detail"] == "2FA code required"
    login(client, totp_code=pyotp.TOTP(secret).now())


def test_password_change_ends_sessions(client, auth):
    uid = client.get("/api/admin/me", headers=auth).json()["id"]
    r = client.put(f"/api/admin/users/{uid}", headers=auth, json={"password": "another-long-password"})
    assert r.status_code == 200
    assert client.get("/api/admin/me", headers=auth).status_code == 401
    login(client, "another-long-password")


def test_password_policy_and_long_login(client, auth):
    user = {"email": "u@example.com", "username": "u", "password": "short"}
    assert client.post("/api/admin/users", headers=auth, json=user).status_code == 422
    r = client.post("/api/admin/login", json={"email": ADMIN["email"], "password": "x" * 500})
    assert r.status_code == 401


def test_public_forms_reject_oversized_input(client):
    assert client.post("/api/feedback", json={"rating": 5, "feedback_text": "ok"}).status_code == 200
    assert client.post("/api/feedback", json={"rating": 5, "feedback_text": "x" * 6000}).status_code == 422
    event = {"tool_id": "a", "tool_name": "a", "event_type": "visit"}
    assert client.post("/api/analytics/event", json=event).status_code == 200
    assert client.post("/api/analytics/event", json={**event, "event_data": {"a": "x" * 5000}}).status_code == 422


def test_wildcard_cors_is_ignored(client):
    r = client.get("/api/tools", headers={"Origin": "https://other.example"})
    assert "access-control-allow-origin" not in r.headers


PUBLIC = ["/api/", "/api/analytics/event", "/api/feedback", "/api/tool-suggestions", "/api/domain", "/api/site-test", "/api/security-scan"]


@pytest.mark.parametrize("site,keeps_accounts", [("127.be", True), ("ascit.koodh.com", False)])
def test_no_admin_on_the_live_sites(site, keeps_accounts):
    """The admin login and Autosoft are off. Accounts of visitors are on 127.be, and the other site passes them on."""
    code = "import server; print(*server.app.openapi()['paths'], *[m.cls.__name__ for m in server.app.user_middleware])"
    env = {**os.environ, "FRONTEND_URL": f"https://{site}"}
    out = subprocess.run([sys.executable, "-c", code], cwd=Path(server.__file__).parent, env=env, capture_output=True, text=True, check=True).stdout.split()
    paths = [p for p in out if p.startswith("/api/")]
    assert ("/api/account/signin" in paths) is keeps_accounts and ("SharedAccounts" in out) is not keeps_accounts
    assert [p for p in paths if not p.startswith(("/api/account/", "/api/wishlists"))] == PUBLIC


def test_domain_lookup(client, monkeypatch):
    async def lookup(domain):
        return {"domain": domain, "found": True}

    monkeypatch.setattr(server.domain_info, "lookup", lookup)
    monkeypatch.setattr(server, "domain_limiter", server.domain_info.Limiter(2, 60))
    assert client.post("/api/domain", json={"domain": "http://x"}).status_code == 422
    assert client.post("/api/domain", json={"domain": "Voorbeeld.be"}).json() == {"domain": "voorbeeld.be", "found": True}
    client.post("/api/domain", json={"domain": "voorbeeld.be"})
    assert client.post("/api/domain", json={"domain": "voorbeeld.be"}).status_code == 429


def test_forms_have_a_limit(client, monkeypatch):
    monkeypatch.setattr(server, "form_limiter", server.domain_info.Limiter(2, 60))
    answers = [client.post("/api/feedback", json={"rating": 5, "feedback_text": "ok"}).status_code for _ in range(3)]
    assert answers == [200, 200, 429]

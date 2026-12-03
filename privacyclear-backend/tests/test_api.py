import os

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["ADMIN_EMAILS"] = "boss@example.com"
os.environ["ANTHROPIC_API_KEY"] = ""

import pytest
from fastapi.testclient import TestClient

from app.db import Base, engine
from app.main import app, _hits

POLICY = ("We collect your name, email, IP address and precise location. We may share personal "
          "information with advertising partners and affiliates. We use cookies and tracking "
          "technologies. We may sell your personal data. Data is retained as long as necessary. "
          "You may request deletion of your personal data and opt out of marketing at any time. "
          "We use encryption to protect your data. We reserve the right to change this policy. ") * 2


@pytest.fixture(autouse=True)
def fresh():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    _hits.clear()
    yield


client = TestClient(app)


def auth(email="a@example.com"):
    r = client.post("/auth/register", json={"email": email, "password": "supersecret1"})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_register_login_me():
    h = auth()
    assert client.get("/auth/me", headers=h).json()["email"] == "a@example.com"
    assert client.post("/auth/register", json={"email": "a@example.com", "password": "supersecret1"}).status_code == 409
    assert client.post("/auth/login", json={"email": "a@example.com", "password": "wrongpass1"}).status_code == 401
    assert client.post("/auth/login", json={"email": "a@example.com", "password": "supersecret1"}).status_code == 200


def test_analyze_text_and_cache():
    r = client.post("/analyze", json={"text": POLICY})
    assert r.status_code == 200
    body = r.json()
    assert body["engine"] == "rules" and 0 <= body["score"] <= 100 and body["findings"]
    assert any(f["title"] == "May sell your data" for f in body["findings"])
    assert client.post("/analyze", json={"text": POLICY}).json()["cached"] is True


def test_analyze_validation():
    assert client.post("/analyze", json={}).status_code == 422
    assert client.post("/analyze", json={"text": "short"}).status_code == 422
    assert client.post("/analyze", json={"url": "http://127.0.0.1/x"}).status_code == 422  # SSRF blocked


def test_history_is_private():
    h1, h2 = auth("a@example.com"), auth("b@example.com")
    aid = client.post("/analyze", json={"text": POLICY}, headers=h1).json()["id"]
    assert len(client.get("/analyses", headers=h1).json()) == 1
    assert client.get("/analyses", headers=h2).json() == []
    assert client.get(f"/analyses/{aid}", headers=h2).status_code == 404
    assert client.delete(f"/analyses/{aid}", headers=h1).status_code == 204


def test_articles_admin_only():
    user, admin = auth("a@example.com"), auth("boss@example.com")
    art = {"slug": "hello-world", "title": "Hello", "body": "Body"}
    assert client.post("/admin/articles", json=art, headers=user).status_code == 403
    assert client.post("/admin/articles", json=art, headers=admin).status_code == 201
    assert client.get("/articles/hello-world").status_code == 200
    assert len(client.get("/articles").json()) == 1


def test_anonymous_rate_limit():
    codes = [client.post("/analyze", json={"text": POLICY}).status_code for _ in range(10)]
    assert 429 in codes

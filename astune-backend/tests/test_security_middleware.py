from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

from app.core.exception_handlers import register_exception_handlers
from app.main import create_app
from app.middlewares.request_id import RequestIdMiddleware
from app.middlewares.security import MAX_BODY_BYTES, SecurityMiddleware


def probe_app():
    app = FastAPI()
    register_exception_handlers(app)
    app.add_middleware(SecurityMiddleware)
    app.add_middleware(RequestIdMiddleware)

    @app.post("/api/v1/echo")
    async def echo(request: Request):
        return {"size": len(await request.body())}

    @app.get("/docs")
    def docs():
        return {"docs": True}

    return app


def test_api_responses_carry_security_headers():
    response = TestClient(probe_app()).post("/api/v1/echo", content=b"{}")
    assert response.status_code == 200
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["Referrer-Policy"] == "no-referrer"
    assert "default-src 'none'" in response.headers["Content-Security-Policy"]


def test_local_docs_are_not_blocked_by_the_api_csp():
    response = TestClient(probe_app()).get("/docs")
    assert "Content-Security-Policy" not in response.headers
    assert response.headers["X-Content-Type-Options"] == "nosniff"


def test_oversized_bodies_are_rejected_with_the_shared_error():
    client = TestClient(probe_app())
    response = client.post("/api/v1/echo", content=b"x" * (MAX_BODY_BYTES + 1))
    assert response.status_code == 413
    error = response.json()["error"]
    assert error["code"] == "PAYLOAD_TOO_LARGE"
    assert error["request_id"] == response.headers["X-Request-ID"]

    def chunks():
        for _ in range(5):
            yield b"x" * (MAX_BODY_BYTES // 4)

    streamed = client.post("/api/v1/echo", content=chunks())
    assert streamed.status_code == 413

    assert client.post("/api/v1/echo", content=b"x" * MAX_BODY_BYTES).json() == {"size": MAX_BODY_BYTES}


def test_cors_never_allows_credentials_or_unused_methods(monkeypatch):
    monkeypatch.setenv("APP_CORS_ORIGINS", "http://127.0.0.1:3000")
    from app.core.config import get_settings
    get_settings.cache_clear()
    try:
        client = TestClient(create_app())
        response = client.options("/health", headers={
            "Origin": "http://127.0.0.1:3000",
            "Access-Control-Request-Method": "DELETE",
        })
        assert "access-control-allow-credentials" not in response.headers
        assert "DELETE" not in response.headers.get("access-control-allow-methods", "")
        other = client.options("/health", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"})
        assert other.headers.get("access-control-allow-origin") is None
    finally:
        get_settings.cache_clear()

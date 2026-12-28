from unittest.mock import Mock

import pytest
from fastapi import APIRouter, Depends, FastAPI
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.api.app import app
from app.api.middleware import public_auth
from app.config.settings import settings
from app.modules.accounts.dependencies import current_uid


def test_new_routes_require_auth_by_default(monkeypatch):
    api = FastAPI(middleware=app.user_middleware)

    router = APIRouter()

    @router.get("/new")
    @public_auth
    def public():
        return "public"

    @router.post("/new")
    def protected():
        return "protected"

    api.include_router(router, prefix="/nested")

    @api.get("/new")
    def unguarded():
        return "protected"

    @api.get("/me")
    def identity(uid: str = Depends(current_uid)):
        return uid

    @api.websocket("/socket")
    async def socket():
        pytest.fail("Anonymous connection reached the handler")

    verify = Mock(side_effect=ValueError("invalid"))
    monkeypatch.setattr("firebase_admin.auth.verify_id_token", verify)
    with TestClient(api) as client:
        assert client.get("/nested/new").json() == "public"
        assert client.post("/nested/new").status_code == 401
        for headers in (
            {},
            {"Authorization": "Basic abc"},
            {"Authorization": "Bearer bad"},
        ):
            response = client.get("/new", headers=headers)
            assert response.status_code == 401
            assert response.headers["WWW-Authenticate"] == "Bearer"
        with pytest.raises(WebSocketDisconnect), client.websocket_connect("/socket"):
            pass

        verify.side_effect = None
        client.headers["Authorization"] = "Bearer valid"
        for provider in ("password", "custom", "anonymous", None):
            verify.return_value = {
                "uid": "alice",
                "phone_number": "+16505550123",
                "firebase": {"sign_in_provider": provider},
            }
            assert client.get("/me").status_code == 403
        verify.return_value = {
            "uid": "alice",
            "firebase": {"sign_in_provider": "phone"},
        }
        assert client.get("/new").json() == "protected"
        verify.reset_mock()
        assert client.get("/me").json() == "alice"
        verify.assert_called_once_with("valid")


def test_public_exceptions_are_scoped(monkeypatch):
    monkeypatch.setattr(settings, "storage_backend", "gcs")
    with TestClient(app) as client:
        assert client.get("/health").status_code == 200
        assert client.post("/health").status_code == 401
        assert client.get("/ready/extra").status_code == 401
        assert client.get("/docs").status_code == 401
        assert client.get("/openapi.json").status_code == 401
        assert client.get("/api/demo-media/a.b.c").status_code == 401

        monkeypatch.setattr(settings, "storage_backend", "local")
        for path in ("/docs", "/docs/oauth2-redirect", "/redoc", "/openapi.json"):
            assert client.get(path).status_code == 401
        assert client.get("/api/demo-media/a.b.c").status_code == 404
        assert client.get("/api/demo-media/admin").status_code == 404
        assert client.get("/api/demo-media/a.b.c/extra").status_code == 401
        assert client.get("/api/library").status_code == 401

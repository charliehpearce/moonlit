import os
from unittest.mock import AsyncMock
from uuid import uuid4

import httpx
import pytest
from redis.exceptions import ConnectionError
from sqlalchemy import select

from app.api.app import app, lifespan
from app.config.settings import settings
from app.infrastructure.database.instance import engine, sessions
from app.infrastructure.database.models import Account
from app.modules.accounts.repository import ensure_account


@pytest.mark.asyncio
async def test_health_and_missing_token():
    async with (
        lifespan(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client,
    ):
        assert (await client.get("/health")).json() == {"status": "ok"}
        assert (await client.put("/api/me")).status_code == 401


requires_stack = pytest.mark.skipif(
    not settings.database_url.endswith("/storybook_test")
    or os.environ.get("FIREBASE_AUTH_EMULATOR_HOST") != "127.0.0.1:9099",
    reason="Requires storybook_test and local Firebase Auth Emulator",
)


async def register():
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key",
            json={
                "email": f"{uuid4()}@example.test",
                "password": "LocalTest123",
                "returnSecureToken": True,
            },
        )
    response.raise_for_status()
    data = response.json()
    return data["localId"], {"Authorization": "Bearer " + data["idToken"]}


@requires_stack
@pytest.mark.asyncio
async def test_accounts(monkeypatch):
    async with (
        lifespan(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client,
    ):
        assert (await client.get("/ready")).status_code == 200
        assert (
            await client.put("/api/me", headers={"Authorization": "Bearer invalid"})
        ).status_code == 401
        uid, headers = await register()
        other_uid, other_headers = await register()
        result = await client.put("/api/me", headers=headers)
        assert result.status_code == 200
        account = result.json()
        assert account["firebase_uid"] == uid
        other = (
            await client.put(
                "/api/me", headers=other_headers, json={"firebase_uid": uid}
            )
        ).json()
        assert other["firebase_uid"] == other_uid
        assert account["id"] != other["id"]
        with monkeypatch.context() as patch:
            patch.setattr(
                "app.modules.accounts.service.ensure_account",
                AsyncMock(side_effect=AssertionError("Cache miss")),
            )
            assert (await client.put("/api/me", headers=headers)).json() == account
        for method in ("get", "set", "ping"):
            monkeypatch.setattr(
                app.state.cache, method, AsyncMock(side_effect=ConnectionError())
            )
        assert (await client.get("/ready")).status_code == 503
        assert (await client.put("/api/me", headers=headers)).json() == account


@requires_stack
@pytest.mark.asyncio
async def test_rollback():
    uid = str(uuid4())
    try:
        async with sessions() as session:
            with pytest.raises(RuntimeError, match="abort"):
                async with session.begin():
                    await ensure_account(session, "demo-storybook", uid)
                    raise RuntimeError("abort")
            assert (
                await session.scalar(select(Account).where(Account.firebase_uid == uid))
                is None
            )
    finally:
        await engine.dispose()

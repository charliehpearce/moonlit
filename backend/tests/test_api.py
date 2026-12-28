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
    not settings.database_url.endswith("/storybook_test"),
    reason="Requires storybook_test and Redis",
)


@requires_stack
@pytest.mark.asyncio
async def test_accounts(monkeypatch, register):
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
        uid, headers = register()
        other_uid, other_headers = register()
        result = await client.put("/api/me", headers=headers)
        assert result.status_code == 200
        account = result.json()
        assert account["firebaseUid"] == uid
        other = (
            await client.put(
                "/api/me", headers=other_headers, json={"firebase_uid": uid}
            )
        ).json()
        assert other["firebaseUid"] == other_uid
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
                    await ensure_account(session, settings.firebase_project_id, uid)
                    raise RuntimeError("abort")
            assert (
                await session.scalar(select(Account).where(Account.firebase_uid == uid))
                is None
            )
    finally:
        await engine.dispose()

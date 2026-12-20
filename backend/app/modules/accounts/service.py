import logging
from uuid import UUID

from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config.settings import settings

from .repository import ensure_account

logger = logging.getLogger(__name__)


async def resolve_account(session: AsyncSession, cache: Redis, uid: str) -> UUID:
    project = settings.firebase_project_id
    key = f"storybook:account:{project}:{uid}"
    try:
        cached = await cache.get(key)
        if cached:
            return UUID(cached.decode() if isinstance(cached, bytes) else cached)
    except (RedisError, ValueError):
        logger.warning("Account cache read failed", exc_info=True)

    async with session.begin():
        account_id = await ensure_account(session, project, uid)

    try:
        await cache.set(key, str(account_id), ex=300)
    except RedisError:
        logger.warning("Account cache write failed", exc_info=True)
    return account_id

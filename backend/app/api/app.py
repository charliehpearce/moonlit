from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from firebase_admin import delete_app
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.middleware import FirebaseAuthMiddleware, public_auth
from app.config.settings import settings
from app.infrastructure.database.instance import engine
from app.modules.accounts.dependencies import initialize_firebase
from app.modules.accounts.routes import router
from app.modules.library.routes import router as library_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    firebase = initialize_firebase()
    try:
        async with Redis.from_url(
            settings.redis_url,
            decode_responses=True,
            socket_timeout=1,
            socket_connect_timeout=1,
        ) as cache:
            app.state.cache = cache
            yield
    finally:
        await engine.dispose()
        delete_app(firebase)


app = FastAPI(title="Storybook", lifespan=lifespan)
app.add_middleware(FirebaseAuthMiddleware)
app.include_router(router)
app.include_router(library_router)


@app.get("/health")
@public_auth
async def health():
    return {"status": "ok"}


@app.get("/ready")
@public_auth
async def ready():
    try:
        async with engine.connect() as conn:
            await conn.execute(
                text(
                    "SELECT listening_state, libraries.catalog, library_editions.catalog "
                    "FROM accounts CROSS JOIN libraries CROSS JOIN library_editions LIMIT 0"
                )
            )
        await app.state.cache.ping()
    except (SQLAlchemyError, RedisError, OSError) as exc:
        raise HTTPException(503, "Storage unavailable") from exc
    return {"status": "ok"}

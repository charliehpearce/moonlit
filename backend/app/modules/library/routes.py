from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.api.middleware import signed_media_auth
from app.config.settings import settings
from app.infrastructure.database.instance import get_session
from app.infrastructure.database.models import Account, Edition, Library
from app.infrastructure.storage.local import local_object
from app.infrastructure.storage.media import signed_url
from app.modules.accounts.dependencies import current_uid

from .catalog import Catalog
from .state import Snapshot

router = APIRouter(prefix="/api")
Session = Annotated[AsyncSession, Depends(get_session)]


def listener(uid: Annotated[str, Depends(current_uid)]) -> str:
    if settings.listener_uid and uid != settings.listener_uid:
        raise HTTPException(403, "Private library")
    return uid


Listener = Annotated[str, Depends(listener)]


@router.get("/library")
async def library(session: Session, uid: Listener) -> Catalog:
    edition = await session.get(Edition, (settings.firebase_project_id, uid))
    if edition is None and settings.storage_backend == "local":
        edition = await session.get(Library, settings.firebase_project_id)
    if edition is None:
        raise HTTPException(404, "No published library")
    catalog = Catalog.model_validate(edition.catalog)
    if not catalog.belongs_to(uid if isinstance(edition, Edition) else None):
        raise HTTPException(404, "Invalid edition")
    return catalog


@router.get("/media")
async def media(
    key: str, response: Response, catalog: Annotated[Catalog, Depends(library)]
):
    if not any(
        getattr(record, field) == key for _, record, field in catalog.media_fields()
    ):
        raise HTTPException(404, "Unknown media")
    response.headers["Cache-Control"] = "private, no-store"
    return {"url": await run_in_threadpool(signed_url, key)}


@router.get("/demo-media/{token}", include_in_schema=False)
@signed_media_auth
def demo_media(token: str):
    path = local_object(token)
    if path is None:
        raise HTTPException(404)
    return FileResponse(path)


@router.get("/state")
async def read_state(session: Session, uid: Listener):
    state = await session.scalar(
        select(Account.listening_state).filter_by(
            project_id=settings.firebase_project_id, firebase_uid=uid
        )
    )
    return state or {}


@router.put("/state")
async def save_state(session: Session, uid: Listener, state: Snapshot):
    data = state.model_dump(mode="json")
    statement = insert(Account).values(
        project_id=settings.firebase_project_id, firebase_uid=uid, listening_state=data
    )
    # A late offline retry must never replace newer progress.
    async with session.begin():
        applied = await session.scalar(
            statement.on_conflict_do_update(
                index_elements=[Account.project_id, Account.firebase_uid],
                set_={"listening_state": data},
                where=func.coalesce(Account.listening_state["updatedAt"].astext, "")
                <= state.updated_at,
            ).returning(Account.id)
        )
        if applied is None:
            return {"status": "stale", "state": await read_state(session, uid)}
    return {"status": "ok"}

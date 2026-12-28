from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.models import Record
from app.infrastructure.database.instance import get_session

from .dependencies import current_uid
from .service import resolve_account

router = APIRouter()


class Profile(Record):
    id: UUID
    firebase_uid: str


@router.put("/api/me")
async def sync_profile(
    request: Request,
    uid: Annotated[str, Depends(current_uid)],
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Profile:
    account_id = await resolve_account(session, request.app.state.cache, uid)
    return Profile(id=account_id, firebase_uid=uid)

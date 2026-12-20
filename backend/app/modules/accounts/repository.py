from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models import Account


async def ensure_account(session: AsyncSession, project: str, uid: str) -> UUID:
    identity = {"project_id": project, "firebase_uid": uid}
    statement = (
        insert(Account)
        .values(**identity)
        .on_conflict_do_nothing(
            index_elements=[Account.project_id, Account.firebase_uid]
        )
        .returning(Account.id)
    )
    account_id = await session.scalar(statement)
    if account_id is not None:
        return account_id
    return (
        await session.execute(select(Account.id).filter_by(**identity))
    ).scalar_one()

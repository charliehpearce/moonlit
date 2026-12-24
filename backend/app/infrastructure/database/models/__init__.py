from uuid import UUID, uuid4

from sqlalchemy import String, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Account(Base):
    __tablename__ = "accounts"
    __table_args__ = (UniqueConstraint("project_id", "firebase_uid"),)
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    project_id: Mapped[str] = mapped_column(String(128))
    firebase_uid: Mapped[str] = mapped_column(String(128))
    listening_state: Mapped[dict] = mapped_column(JSONB, server_default="{}")


class Library(Base):
    __tablename__ = "libraries"
    project_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    catalog: Mapped[dict] = mapped_column(JSONB)


class Edition(Base):
    __tablename__ = "library_editions"
    project_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    firebase_uid: Mapped[str] = mapped_column(String(128), primary_key=True)
    catalog: Mapped[dict] = mapped_column(JSONB)

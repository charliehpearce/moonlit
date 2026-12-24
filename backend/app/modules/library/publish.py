"""Validate a complete catalog, upload referenced media, then publish atomically."""

import argparse
import asyncio
import hashlib
from pathlib import Path

from sqlalchemy.dialects.postgresql import insert

from app.config.settings import settings
from app.infrastructure.database.instance import engine, sessions
from app.infrastructure.database.models import Edition, Library
from app.infrastructure.storage.media import namespace, store

from .catalog import Catalog
from .edition import Overrides

IMAGES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


def validate_uid(uid: str | None):
    if uid is None:
        if not (settings.emulator and settings.storage_backend == "local"):
            raise ValueError("--uid is required for customer publishing")
    elif not uid.strip() or len(uid) > 128:
        raise ValueError("Invalid Firebase UID")


def prepare(catalog: Catalog, root: Path, uid: str | None = None) -> Catalog:
    validate_uid(uid)
    published = catalog.model_copy(deep=True)
    root = root.resolve(strict=True)
    files = {}
    for scope, record, field in published.media_fields():
        path = (root / getattr(record, field)).resolve(strict=True)
        if (
            not path.is_relative_to(root)
            or not path.is_file()
            or not path.stat().st_size
        ):
            raise ValueError(f"Expected nonempty file below {root}: {path}")
        suffix = path.suffix.lower()
        types = IMAGES if field.endswith("Image") else {".mp3": "audio/mpeg"}
        if suffix not in types:
            raise ValueError(f"Unsupported media for {field}: {path}")
        with path.open("rb") as file:
            digest = hashlib.file_digest(file, "sha256").hexdigest()
        prefix = f"{namespace(uid)}{scope}/" if uid else "media/"
        key = f"{prefix}{digest}{suffix}"
        files[key] = (path, types[suffix])
        setattr(record, field, key)
    storage = store()
    for key, (path, content_type) in files.items():
        storage.upload(path, key, content_type)
    return published


async def publish(catalog: Catalog, uid: str | None = None):
    validate_uid(uid)
    if not catalog.belongs_to(uid):
        raise ValueError("Cannot publish another customer's objects")
    data = catalog.model_dump()
    if uid:
        statement = (
            insert(Edition)
            .values(
                project_id=settings.firebase_project_id, firebase_uid=uid, catalog=data
            )
            .on_conflict_do_update(
                index_elements=[Edition.project_id, Edition.firebase_uid],
                set_={"catalog": data},
            )
        )
    else:
        statement = (
            insert(Library)
            .values(project_id=settings.firebase_project_id, catalog=data)
            .on_conflict_do_update(
                index_elements=[Library.project_id], set_={"catalog": data}
            )
        )
    async with sessions.begin() as session:
        await session.execute(statement)


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("media_dir", type=Path)
    parser.add_argument(
        "--uid", help="Customer's Firebase UID (required for live storage)"
    )
    parser.add_argument("--overrides", type=Path, help="Customer media and timing JSON")
    args = parser.parse_args()
    if args.overrides and not args.uid:
        parser.error("--overrides requires --uid")
    catalog = Catalog.model_validate_json(args.manifest.read_bytes())
    if args.overrides:
        catalog = Overrides.model_validate_json(args.overrides.read_bytes()).apply(
            catalog
        )
    try:
        await publish(prepare(catalog, args.media_dir, args.uid), args.uid)
    finally:
        await engine.dispose()
    print(f"Published {len(catalog.stories)} stories to {settings.firebase_project_id}")


if __name__ == "__main__":
    asyncio.run(main())

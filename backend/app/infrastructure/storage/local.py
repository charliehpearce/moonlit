import secrets
import shutil
from datetime import UTC, datetime, timedelta
from pathlib import Path

import jwt

from app.config.settings import settings

LOCAL_ROOT = Path(".objects")
_LOCAL_SECRET = secrets.token_bytes(32)


class LocalStore:
    def upload(self, path: Path, key: str, content_type: str) -> None:
        destination = LOCAL_ROOT / key
        destination.parent.mkdir(parents=True, exist_ok=True)
        if not destination.exists():
            shutil.copyfile(path, destination)

    def signed_url(self, key: str, ttl: timedelta) -> str:
        token = jwt.encode(
            {"sub": key, "exp": datetime.now(UTC) + ttl},
            _LOCAL_SECRET,
            algorithm="HS256",
        )
        return f"{settings.local_media_origin.rstrip('/')}/api/demo-media/{token}"


def local_object(token: str) -> Path | None:
    if settings.storage_backend != "local" or not settings.emulator:
        return None
    try:
        key = jwt.decode(
            token,
            _LOCAL_SECRET,
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]},
        )["sub"]
    except jwt.InvalidTokenError:
        return None
    path = (LOCAL_ROOT / key).resolve()
    return (
        path if path.is_relative_to(LOCAL_ROOT.resolve()) and path.is_file() else None
    )

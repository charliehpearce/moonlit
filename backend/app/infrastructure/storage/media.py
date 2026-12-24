import hashlib
import re
from datetime import timedelta

from app.config.settings import settings

from .base import ObjectStore
from .gcs import GCSStore
from .local import LocalStore

TTL = timedelta(hours=1)
OBJECT_KEY = re.compile(
    r"media/(?:[0-9a-f]{64}/[A-Za-z0-9_-]+/)?[0-9a-f]{64}\.(?:mp3|webp|jpg|jpeg|png)"
)


def namespace(uid: str) -> str:
    identity = f"{settings.firebase_project_id}\0{uid}".encode()
    return f"media/{hashlib.sha256(identity).hexdigest()}/"


def store() -> ObjectStore:
    if settings.storage_backend == "local":
        if not settings.emulator:
            raise RuntimeError("Local storage requires the demo Auth Emulator")
        return LocalStore()
    return GCSStore()


def signed_url(key: str) -> str:
    return store().signed_url(key, TTL)

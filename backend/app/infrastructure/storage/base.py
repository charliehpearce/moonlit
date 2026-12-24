from datetime import timedelta
from pathlib import Path
from typing import Protocol


class ObjectStore(Protocol):
    def upload(self, path: Path, key: str, content_type: str) -> None:
        """Store an immutable object, reusing identical content."""
        ...

    def signed_url(self, key: str, ttl: timedelta) -> str:
        """Issue a time-limited GET URL, supporting range requests."""
        ...

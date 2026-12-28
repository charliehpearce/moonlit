from datetime import datetime
from typing import Literal, Self

from pydantic import (
    ConfigDict,
    Field,
    NonNegativeFloat,
    field_validator,
    model_validator,
)

from app.core.models import Record


class SnapshotModel(Record):
    model_config = ConfigDict(strict=True)


class Preferences(SnapshotModel):
    speed: float
    sleep_default: Literal[0, 15, 30, 45, "end"]
    fade_out: bool
    text_size: Literal["small", "medium", "large"]
    highlight: bool
    bedtime_nudge: bool
    goodnight_note: bool

    @field_validator("speed")
    @classmethod
    def check_speed(cls, value: float):
        if value not in (0.8, 1, 1.2, 1.5):
            raise ValueError("Unknown playback speed")
        return value


class Progress(SnapshotModel):
    story_id: str
    chapter_id: str
    position_sec: NonNegativeFloat
    heard_chapter_ids: list[str]
    saved: bool
    updated_at: str = Field(min_length=0)

    @field_validator("updated_at")
    @classmethod
    def timestamp_or_bookmark(cls, value: str):
        return canonical(value) if value else ""


def canonical(value: str) -> str:
    parsed = datetime.strptime(value, "%Y-%m-%dT%H:%M:%S.%fZ")
    if parsed.isoformat(timespec="milliseconds") + "Z" != value:
        raise ValueError("Use UTC timestamps with milliseconds")
    return value


class Snapshot(SnapshotModel):
    settings: Preferences
    progress: dict[str, Progress]
    updated_at: str

    @model_validator(mode="after")
    def valid(self) -> Self:
        canonical(self.updated_at)
        if any(key != item.story_id for key, item in self.progress.items()):
            raise ValueError("Progress keys must match story IDs")
        return self

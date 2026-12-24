from datetime import datetime
from typing import Annotated, Literal, Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    NonNegativeFloat,
    field_validator,
    model_validator,
)


class SnapshotModel(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


class Preferences(SnapshotModel):
    speed: float
    sleepDefault: Literal[0, 15, 30, 45, "end"]
    fadeOut: bool
    textSize: Literal["small", "medium", "large"]
    highlight: bool
    bedtimeNudge: bool
    goodnightNote: bool

    @field_validator("speed")
    @classmethod
    def check_speed(cls, value: float):
        if value not in (0.8, 1, 1.2, 1.5):
            raise ValueError("Unknown playback speed")
        return value


class Progress(SnapshotModel):
    storyId: str = Field(min_length=1)
    chapterId: str = Field(min_length=1)
    positionSec: NonNegativeFloat
    heardChapterIds: list[str]
    saved: bool
    updatedAt: str

    @field_validator("updatedAt")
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
    progress: dict[Annotated[str, Field(min_length=1)], Progress]
    updatedAt: str

    @model_validator(mode="after")
    def valid(self) -> Self:
        canonical(self.updatedAt)
        if any(key != item.storyId for key, item in self.progress.items()):
            raise ValueError("Progress keys must match story IDs")
        return self

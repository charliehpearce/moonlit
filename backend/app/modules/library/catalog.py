from collections.abc import Iterator
from typing import Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    NonNegativeFloat,
    PositiveFloat,
    PositiveInt,
    model_validator,
)

from app.infrastructure.storage.media import OBJECT_KEY, namespace


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, str_min_length=1)


class Sentence(Record):
    start: NonNegativeFloat
    end: PositiveFloat
    paragraph: int
    text: str


class Chapter(Record):
    id: str
    number: PositiveInt
    title: str
    audioUrl: str | None = None
    durationSec: PositiveFloat
    transcript: list[Sentence]

    @model_validator(mode="after")
    def check_timing(self) -> Self:
        previous_end = 0
        for sentence in self.transcript:
            if not previous_end <= sentence.start < sentence.end <= self.durationSec:
                raise ValueError(f"Invalid transcript timing for {self.id}")
            previous_end = sentence.end
        return self


class Story(Record):
    id: str = Field(pattern=r"^[A-Za-z0-9_-]+$", max_length=128)
    title: str
    blurb: str
    tags: list[str]
    heroImage: str
    playerImage: str
    coverImage: str
    chapters: list[Chapter] = Field(min_length=1)

    @model_validator(mode="after")
    def check_chapters(self) -> Self:
        if len({c.id for c in self.chapters}) != len(self.chapters):
            raise ValueError("Chapter IDs must be unique within each story")
        for number, chapter in enumerate(self.chapters, 1):
            if chapter.number != number:
                raise ValueError("Chapters must be ordered starting at 1")
        return self


class Catalog(Record):
    narrator: str
    homeImage: str
    settingsImage: str
    goodnightImage: str
    goodnightAudio: str | None = None
    stories: list[Story] = Field(min_length=1)

    @model_validator(mode="after")
    def check_stories(self) -> Self:
        if any(s.id == "_library" for s in self.stories):
            raise ValueError("Reserved story ID")
        if len({s.id for s in self.stories}) != len(self.stories):
            raise ValueError("Story IDs must be unique")
        return self

    def media_fields(self) -> Iterator[tuple[str, Record, str]]:
        """Only these fields can be uploaded and signed."""
        yield "_library", self, "homeImage"
        yield "_library", self, "settingsImage"
        yield "_library", self, "goodnightImage"
        if self.goodnightAudio:
            yield "_library", self, "goodnightAudio"
        for story in self.stories:
            yield story.id, story, "heroImage"
            yield story.id, story, "playerImage"
            yield story.id, story, "coverImage"
            for chapter in story.chapters:
                if chapter.audioUrl:
                    yield story.id, chapter, "audioUrl"

    def belongs_to(self, uid: str | None) -> bool:
        customer = namespace(uid) if uid else None
        for scope, record, field in self.media_fields():
            key = getattr(record, field)
            if not OBJECT_KEY.fullmatch(key):
                return False
            if customer:
                if not key.startswith(f"{customer}{scope}/"):
                    return False
            elif key.count("/") != 1:
                return False
        return True

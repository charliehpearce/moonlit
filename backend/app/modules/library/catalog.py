from collections.abc import Iterator
from typing import Self

from pydantic import (
    Field,
    NonNegativeFloat,
    PositiveFloat,
    PositiveInt,
    model_validator,
)

from app.core.models import Record
from app.infrastructure.storage.media import OBJECT_KEY, namespace


class Sentence(Record):
    start: NonNegativeFloat
    end: PositiveFloat
    paragraph: int
    text: str


class Chapter(Record):
    id: str
    number: PositiveInt
    title: str
    audio_url: str | None = None
    duration_sec: PositiveFloat
    transcript: list[Sentence]

    @model_validator(mode="after")
    def check_timing(self) -> Self:
        previous_end = 0
        for sentence in self.transcript:
            if not previous_end <= sentence.start < sentence.end <= self.duration_sec:
                raise ValueError(f"Invalid transcript timing for {self.id}")
            previous_end = sentence.end
        return self


class Story(Record):
    id: str = Field(pattern=r"^[A-Za-z0-9_-]+$", max_length=128)
    title: str
    blurb: str
    tags: list[str]
    hero_image: str
    player_image: str
    cover_image: str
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
    home_image: str
    settings_image: str
    goodnight_image: str
    goodnight_audio: str | None = None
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
        yield "_library", self, "home_image"
        yield "_library", self, "settings_image"
        yield "_library", self, "goodnight_image"
        if self.goodnight_audio:
            yield "_library", self, "goodnight_audio"
        for story in self.stories:
            yield story.id, story, "hero_image"
            yield story.id, story, "player_image"
            yield story.id, story, "cover_image"
            for chapter in story.chapters:
                if chapter.audio_url:
                    yield story.id, chapter, "audio_url"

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

"""Overlay the customer's finished media and timing on a shared base manifest."""

from pydantic import Field

from app.core.models import Record

from .catalog import Catalog, Sentence


class ChapterOverrides(Record):
    audio_url: str | None = None
    duration_sec: float | None = None
    transcript: list[Sentence] | None = None


class StoryOverrides(Record):
    hero_image: str | None = None
    cover_image: str | None = None
    player_image: str | None = None
    chapters: dict[str, ChapterOverrides] = Field(default_factory=dict)


class Overrides(Record):
    narrator: str | None = None
    home_image: str | None = None
    settings_image: str | None = None
    goodnight_image: str | None = None
    goodnight_audio: str | None = None
    stories: dict[str, StoryOverrides] = Field(default_factory=dict)

    def apply(self, base: Catalog) -> Catalog:
        data = base.model_dump()
        data.update(self.model_dump(exclude_unset=True, exclude={"stories"}))
        updates = self.stories.copy()
        for story in data["stories"]:
            change = updates.pop(story["id"], None)
            if change is None:
                continue
            story.update(change.model_dump(exclude_unset=True, exclude={"chapters"}))
            chapters = change.chapters.copy()
            for chapter in story["chapters"]:
                override = chapters.pop(chapter["id"], None)
                if override:
                    chapter.update(override.model_dump(exclude_unset=True))
            if chapters:
                raise ValueError(
                    f"Unknown chapter IDs in {story['id']}: {list(chapters)}"
                )
        if updates:
            raise ValueError(f"Unknown story IDs: {list(updates)}")
        return Catalog.model_validate(data)

from datetime import timedelta
from unittest.mock import MagicMock

import httpx
import pytest
from fastapi import HTTPException
from pydantic import ValidationError
from test_api import requires_stack

from app.api.app import app, lifespan
from app.config.settings import settings
from app.infrastructure.storage import gcs, media
from app.infrastructure.storage import local as local_store
from app.modules.library.catalog import Catalog
from app.modules.library.edition import Overrides
from app.modules.library.publish import prepare, publish
from app.modules.library.routes import listener
from app.modules.library.state import Progress


@pytest.fixture
def catalog():
    return Catalog.model_validate(
        {
            "narrator": "Reader",
            "homeImage": "home.png",
            "settingsImage": "home.png",
            "goodnightImage": "home.png",
            "stories": [
                {
                    "id": "fox",
                    "title": "Fox",
                    "blurb": "Story",
                    "tags": [],
                    "heroImage": "home.png",
                    "playerImage": "home.png",
                    "coverImage": "home.png",
                    "chapters": [
                        {
                            "id": "a",
                            "number": 1,
                            "title": "First",
                            "audioUrl": "a.mp3",
                            "durationSec": 10,
                            "transcript": [
                                {"start": 0, "end": 4, "text": "Fox.", "paragraph": 1}
                            ],
                        }
                    ],
                }
            ],
        }
    )


@pytest.fixture
def local(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "storage_backend", "local")
    monkeypatch.setattr(local_store, "LOCAL_ROOT", tmp_path / "objects")
    source = tmp_path / "source"
    source.mkdir()
    (source / "home.png").write_bytes(b"image")
    (source / "a.mp3").write_bytes(b"0123456789")
    return source


def test_bookmark_serialization():
    bookmark = Progress(
        story_id="fox_moon",
        chapter_id="first",
        position_sec=0,
        heard_chapter_ids=[],
        saved=True,
        updated_at="",
    )
    data = bookmark.model_dump(mode="json")
    assert data == {
        "storyId": "fox_moon",
        "chapterId": "first",
        "positionSec": 0,
        "heardChapterIds": [],
        "saved": True,
        "updatedAt": "",
    }
    assert Progress.model_validate(data) == bookmark
    with pytest.raises(ValidationError):
        Progress.model_validate({**data, "storyId": ""})


def test_publish(catalog, local):
    original = prepare(catalog, local)
    assert original.home_image == original.settings_image
    assert catalog.home_image == "home.png"
    assert len(list(local_store.LOCAL_ROOT.glob("media/*"))) == 2
    (local / "a.mp3").write_bytes(b"new")
    assert (
        prepare(catalog, local).stories[0].chapters[0].audio_url
        != original.stories[0].chapters[0].audio_url
    )
    catalog.home_image = "../secret.png"
    (local.parent / "secret.png").write_bytes(b"outside")
    with pytest.raises(ValueError):
        prepare(catalog, local)
    catalog.home_image = "a.mp3"
    with pytest.raises(ValueError):
        prepare(catalog, local)


def test_validation(catalog):
    catalog.stories[0].chapters[0].transcript[0].end = 11
    with pytest.raises(ValidationError):
        Catalog.model_validate_json(catalog.model_dump_json())


def test_private_listener(monkeypatch):
    monkeypatch.setattr(settings, "listener_uid", "")
    assert listener("allowed") == "allowed"
    monkeypatch.setattr(settings, "listener_uid", "allowed")
    assert listener("allowed") == "allowed"
    with pytest.raises(HTTPException):
        listener("other")


def test_gcs_upload_and_signing(local, monkeypatch, catalog):
    bucket = MagicMock()
    credentials = MagicMock()
    monkeypatch.setattr(gcs, "_bucket", lambda: (bucket, credentials))
    monkeypatch.setattr(settings, "storage_backend", "gcs")
    monkeypatch.setattr(settings, "gcs_signer_email", "service@example.test")
    with pytest.raises(ValueError):
        prepare(catalog, local)
    key = prepare(catalog, local, "allowed").stories[0].chapters[0].audio_url
    assert key
    bucket.blob.assert_called_with(key)
    blob = bucket.blob.return_value
    blob.upload_from_filename.assert_called_with(
        str(local / "a.mp3"), content_type="audio/mpeg", if_generation_match=0
    )
    media.signed_url(key)
    blob.generate_signed_url.assert_called_once_with(
        version="v4",
        method="GET",
        expiration=timedelta(hours=1),
        service_account_email="service@example.test",
        access_token=credentials.token,
    )


@requires_stack
@pytest.mark.asyncio
async def test_publish_sign_stream_and_sync(local, catalog, monkeypatch, register):
    async with (
        lifespan(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client,
    ):
        for endpoint in ["library", "media", "state"]:
            assert (await client.get("/api/" + endpoint)).status_code == 401
        _, headers = register()
        _, other = register()
        await publish(prepare(catalog, local))
        data = (await client.get("/api/library", headers=headers)).json()
        key = data["stories"][0]["chapters"][0]["audioUrl"]
        unknown = "media/" + "0" * 64 + ".mp3"
        assert (
            await client.get("/api/media", params={"key": unknown}, headers=headers)
        ).status_code == 404
        signed = await client.get("/api/media", params={"key": key}, headers=headers)
        assert "no-store" in signed.headers["cache-control"]
        url = signed.json()["url"]
        response = await client.get(url, headers={"Range": "bytes=2-4"})
        assert response.status_code == 206
        assert response.content == b"234"
        assert (await client.get(url + "invalid")).status_code == 404
        monkeypatch.setattr(media, "TTL", timedelta(seconds=-1))
        assert (await client.get(media.signed_url(key))).status_code == 404
        state = {
            "settings": {
                "speed": 1.2,
                "sleepDefault": 30,
                "fadeOut": True,
                "highlight": True,
                "textSize": "medium",
                "bedtimeNudge": False,
                "goodnightNote": True,
            },
            "progress": {
                "fox": {
                    "storyId": "fox",
                    "chapterId": "a",
                    "positionSec": 42,
                    "heardChapterIds": [],
                    "saved": True,
                    "updatedAt": "2026-12-20T20:00:00.000Z",
                }
            },
            "updatedAt": "2026-12-20T20:00:00.000Z",
        }
        for invalid in [
            {},
            {**state, "updatedAt": "z"},
            {**state, "settings": {}},
            {**state, "progress": {"fox": {}}},
        ]:
            assert (
                await client.put("/api/state", headers=headers, json=invalid)
            ).status_code == 422
        for speed in [1, 1.2]:
            state["settings"]["speed"] = speed
            saved = await client.put("/api/state", headers=headers, json=state)
            assert saved.json() == {"status": "ok"}
        assert (await client.get("/api/state", headers=other)).json() == {}
        older = {**state, "updatedAt": "2026-12-19T20:00:00.000Z"}
        stale = await client.put("/api/state", headers=headers, json=older)
        assert stale.json() == {"status": "stale", "state": state}
        assert (await client.get("/api/state", headers=headers)).json() == state


def test_customer_override_validation(catalog):
    with pytest.raises(ValueError, match="Unknown story"):
        Overrides.model_validate({"stories": {"invalid": {}}}).apply(catalog)
    with pytest.raises(ValueError, match="Unknown chapter"):
        Overrides.model_validate(
            {"stories": {"fox": {"chapters": {"invalid": {}}}}}
        ).apply(catalog)
    with pytest.raises(ValueError, match="Invalid transcript"):
        Overrides.model_validate(
            {"stories": {"fox": {"chapters": {"a": {"durationSec": 1}}}}}
        ).apply(catalog)


@requires_stack
@pytest.mark.asyncio
async def test_customer_isolation(local, catalog, monkeypatch, register):
    async with (
        lifespan(app),
        httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client,
    ):
        first, alice = register()
        second, bob = register()
        await publish(prepare(catalog, local))
        (local / "custom.mp3").write_bytes(b"private")
        (local / "custom.png").write_bytes(b"art")
        personalized = Overrides.model_validate(
            {
                "narrator": "Alice",
                "stories": {
                    "fox": {
                        "heroImage": "custom.png",
                        "chapters": {"a": {"audioUrl": "custom.mp3"}},
                    }
                },
            }
        ).apply(catalog)
        first_catalog = prepare(personalized, local, first)
        await publish(first_catalog, first)
        with pytest.raises(ValueError):
            await publish(first_catalog, second)
        with pytest.raises(ValueError):
            await publish(first_catalog)
        assert (await client.get("/api/library", headers=bob)).json()[
            "narrator"
        ] == "Reader"
        with monkeypatch.context() as patch:
            patch.setattr(settings, "storage_backend", "gcs")
            assert (await client.get("/api/library", headers=bob)).status_code == 404
        second_catalog = prepare(catalog, local, second)
        await publish(second_catalog, second)
        assert (
            await client.get("/api/library", headers=alice)
        ).json() == first_catalog.model_dump()
        assert (
            await client.get("/api/library", headers=bob)
        ).json() == second_catalog.model_dump()
        assert first_catalog.home_image != second_catalog.home_image
        for key, body in [
            (first_catalog.stories[0].hero_image, b"art"),
            (first_catalog.stories[0].chapters[0].audio_url, b"private"),
        ]:
            assert key and key.startswith(media.namespace(first) + "fox/")
            assert (
                await client.get("/api/media", headers=bob, params={"key": key})
            ).status_code == 404
            url = (
                await client.get("/api/media", headers=alice, params={"key": key})
            ).json()["url"]
            assert (await client.get(url)).content == body

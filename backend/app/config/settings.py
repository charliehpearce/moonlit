import os
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = (
        "postgresql+asyncpg://storybook:local_dev@127.0.0.1:5432/storybook"
    )
    redis_url: str = "redis://127.0.0.1:6379/0"
    firebase_project_id: str = "demo-storybook"
    listener_uid: str = ""
    storage_backend: Literal["gcs", "local"] = "gcs"
    gcs_bucket: str = ""
    gcs_signer_email: str = ""
    local_media_origin: str = "http://127.0.0.1:8000"

    @property
    def emulator(self):
        return self.firebase_project_id == "demo-storybook" and bool(
            os.getenv("FIREBASE_AUTH_EMULATOR_HOST")
        )


settings = Settings()

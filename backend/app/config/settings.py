import os
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = (
        "postgresql+asyncpg://storybook:local_dev@127.0.0.1:5432/storybook"
    )
    redis_url: str = "redis://127.0.0.1:6379/0"
    firebase_project_id: str = "moonlit-68161"
    google_application_credentials: str = ""
    listener_uid: str = ""
    storage_backend: Literal["gcs", "local"] = "gcs"
    gcs_bucket: str = ""
    gcs_signer_email: str = ""
    local_media_origin: str = "http://127.0.0.1:8000"


settings = Settings()
# Pydantic reads .env without exporting it. Both Google SDKs use this variable.
if settings.google_application_credentials:
    os.environ.setdefault(
        "GOOGLE_APPLICATION_CREDENTIALS", settings.google_application_credentials
    )

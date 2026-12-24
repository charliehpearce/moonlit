from datetime import timedelta
from functools import cache
from pathlib import Path

import google.auth
from google.api_core.exceptions import PreconditionFailed
from google.auth.transport.requests import Request
from google.cloud import storage

from app.config.settings import settings


@cache
def _bucket():
    if not settings.gcs_bucket or settings.emulator:
        raise RuntimeError("Configure a private GCS bucket with live Firebase")
    credentials, project = google.auth.default(
        scopes=["https://www.googleapis.com/auth/cloud-platform"]
    )
    client = storage.Client(
        project=project or settings.firebase_project_id, credentials=credentials
    )
    return client.bucket(settings.gcs_bucket), credentials


class GCSStore:
    def upload(self, path: Path, key: str, content_type: str) -> None:
        bucket, _ = _bucket()
        try:
            bucket.blob(key).upload_from_filename(
                str(path), content_type=content_type, if_generation_match=0
            )
        except PreconditionFailed:
            # Content-addressed keys already present are immutable.
            pass

    def signed_url(self, key: str, ttl: timedelta) -> str:
        bucket, credentials = _bucket()
        blob = bucket.blob(key)
        if settings.gcs_signer_email:
            if not credentials.valid:
                credentials.refresh(Request())
            return blob.generate_signed_url(
                version="v4",
                expiration=ttl,
                method="GET",
                service_account_email=settings.gcs_signer_email,
                access_token=credentials.token,
            )
        return blob.generate_signed_url(version="v4", expiration=ttl, method="GET")

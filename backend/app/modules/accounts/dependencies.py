import os
from typing import Annotated

import firebase_admin
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth

from app.config.settings import settings


def initialize_firebase():
    if (
        os.getenv("FIREBASE_AUTH_EMULATOR_HOST")
        and settings.firebase_project_id != "demo-storybook"
    ):
        raise RuntimeError("Emulator authentication requires the local demo project")
    return firebase_admin.initialize_app(
        options={"projectId": settings.firebase_project_id}
    )


def current_uid(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())],
) -> str:
    try:
        claims = auth.verify_id_token(credentials.credentials)
    except (ValueError, auth.InvalidIdTokenError) as exc:
        raise HTTPException(
            401, "Invalid Firebase ID token", headers={"WWW-Authenticate": "Bearer"}
        ) from exc
    return claims["uid"]

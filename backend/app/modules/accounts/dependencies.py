from typing import Annotated

import firebase_admin
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth

from app.config.settings import settings


def initialize_firebase():
    # Admin SDK otherwise accepts unsigned tokens if this is set in the shell.
    return firebase_admin.initialize_app(
        options={"projectId": settings.firebase_project_id}
    )


bearer = HTTPBearer()


async def current_uid(
    request: Request,
    # Keep the bearer security scheme in OpenAPI.
    _credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer)],
) -> str:
    return request.state.uid


def verify_uid(token: str) -> str:
    try:
        claims = auth.verify_id_token(token)
    except (ValueError, auth.InvalidIdTokenError) as exc:
        raise HTTPException(
            401, "Invalid Firebase ID token", headers={"WWW-Authenticate": "Bearer"}
        ) from exc
    if claims.get("firebase", {}).get("sign_in_provider") != "phone":
        raise HTTPException(403, "Phone sign-in required")
    return claims["uid"]

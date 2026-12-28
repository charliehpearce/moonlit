from collections.abc import Callable

from fastapi import HTTPException
from fastapi.routing import iter_route_contexts
from starlette.concurrency import run_in_threadpool
from starlette.requests import HTTPConnection
from starlette.responses import JSONResponse
from starlette.routing import Match
from starlette.types import ASGIApp, Receive, Scope, Send
from starlette.websockets import WebSocketClose

from app.config.settings import settings
from app.modules.accounts.dependencies import bearer, verify_uid


def public_auth[T: Callable](handler: T) -> T:
    """Allow anonymous requests to this handler."""
    handler.__dict__["_public_auth"] = True
    return handler


def signed_media_auth[T: Callable](handler: T) -> T:
    """Use the handler's signed URL check for local downloads."""
    handler.__dict__["_signed_media_auth"] = True
    return handler


def _skip_firebase_auth(scope: Scope) -> bool:
    # Match in dispatch order, including router prefixes and HTTP methods.
    for route in iter_route_contexts(scope["app"].routes):
        match, _ = route.matches(scope)
        if match is Match.FULL:
            if getattr(route.endpoint, "_public_auth", False) is True:
                return True
            return (
                getattr(route.endpoint, "_signed_media_auth", False) is True
                and settings.storage_backend == "local"
            )
    return False


class FirebaseAuthMiddleware:
    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] in {"http", "websocket"} and not _skip_firebase_auth(scope):
            connection = HTTPConnection(scope)
            try:
                credentials = await bearer(connection)
                if credentials is None:
                    raise bearer.make_not_authenticated_error()
                connection.state.uid = await run_in_threadpool(
                    verify_uid, credentials.credentials
                )
            except HTTPException as exc:
                if scope["type"] == "websocket":
                    await WebSocketClose(code=1008)(scope, receive, send)
                else:
                    await JSONResponse(
                        {"detail": exc.detail},
                        status_code=exc.status_code,
                        headers=exc.headers,
                    )(scope, receive, send)
                return

        await self.app(scope, receive, send)

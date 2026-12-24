"""The httpOnly refresh-token cookie."""

from fastapi import Response

from app.config import settings

REFRESH_COOKIE_NAME = "refresh_token"
# Sent by the browser only to /auth/* (refresh, logout), not to every API call.
REFRESH_COOKIE_PATH = "/auth"


def set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path=REFRESH_COOKIE_PATH,
        httponly=True,  # JavaScript cannot read it
        secure=settings.cookie_secure,  # HTTPS only when true (production)
        samesite="lax",
    )


def clear_refresh_cookie(response: Response) -> None:
    # Must use the same name, path and flags as set_refresh_cookie to remove it.
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=REFRESH_COOKIE_PATH,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
    )

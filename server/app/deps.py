"""Shared FastAPI dependencies."""

from typing import Annotated
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import Depends, HTTPException, Query, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.db import SessionDep
from app.models import User
from app.services.security import InvalidTokenError, decode_access_token

# auto_error=False: we raise our own 401 (with WWW-Authenticate) below.
# Also adds the "Authorize" button to /docs.
_bearer = HTTPBearer(auto_error=False)


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_current_user(
    session: SessionDep,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> User:
    """The logged-in user from `Authorization: Bearer <access token>`, or 401."""
    if credentials is None:
        raise _unauthorized()

    try:
        user_id = decode_access_token(credentials.credentials)
    except InvalidTokenError as exc:
        raise _unauthorized() from exc

    user = await session.get(User, user_id)
    if user is None:  # token is valid but the account no longer exists
        raise _unauthorized()
    return user


# Use in every protected endpoint, and filter every query by user.id.
CurrentUser = Annotated[User, Depends(get_current_user)]


def get_timezone(
    tz: Annotated[
        str,
        Query(
            max_length=64,
            description="The browser's IANA timezone, e.g. Europe/London",
            examples=["Europe/London"],
        ),
    ],
) -> str:
    """`?tz=` checked against the timezone database, or 422.

    Stats group notes by the user's local day with
    `(created_at AT TIME ZONE :tz)::date`, so "today", weeks and streaks follow
    the user's clock rather than UTC. Passed to SQL as a bound parameter.
    """
    try:
        ZoneInfo(tz)
    except (ZoneInfoNotFoundError, ValueError) as exc:
        # ValueError: malformed keys such as "../etc/passwd"
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"Unknown timezone: {tz}",
        ) from exc
    return tz


# Use in every stats endpoint that works in local days.
TimezoneDep = Annotated[str, Depends(get_timezone)]

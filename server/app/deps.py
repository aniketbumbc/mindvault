"""Shared FastAPI dependencies."""

from typing import Annotated

from fastapi import Depends, HTTPException, status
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

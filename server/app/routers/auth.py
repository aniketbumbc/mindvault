from typing import Annotated

from fastapi import APIRouter, Cookie, HTTPException, Response, status
from fastapi.responses import JSONResponse

from app.db import SessionDep
from app.schemas.auth import LoginIn, RegisterIn, TokenOut
from app.services import auth as auth_service
from app.services.cookies import (
    REFRESH_COOKIE_NAME,
    clear_refresh_cookie,
    set_refresh_cookie,
)
from app.services.security import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

# The refresh token from the httpOnly cookie (None when the browser sent none)
RefreshCookie = Annotated[str | None, Cookie(alias=REFRESH_COOKIE_NAME)]


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterIn, session: SessionDep, response: Response
) -> TokenOut:
    """Create an account. Returns an access token and sets the refresh cookie."""
    try:
        user = await auth_service.register(session, data)
    except auth_service.EmailTakenError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        ) from exc

    refresh_token = await auth_service.issue_refresh_token(session, user.id)
    await session.commit()

    set_refresh_cookie(response, refresh_token)
    return TokenOut(access_token=create_access_token(user.id))


@router.post("/login")
async def login(data: LoginIn, session: SessionDep, response: Response) -> TokenOut:
    """Log in. Returns an access token and sets the refresh cookie."""
    try:
        user = await auth_service.authenticate(session, data)
    except auth_service.InvalidCredentialsError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        ) from exc

    refresh_token = await auth_service.issue_refresh_token(session, user.id)
    await session.commit()

    set_refresh_cookie(response, refresh_token)
    return TokenOut(access_token=create_access_token(user.id))


def _refresh_failed() -> JSONResponse:
    # 401 that also clears the cookie, so the browser stops sending a dead token.
    response = JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={"detail": "Session expired, please log in again"},
    )
    clear_refresh_cookie(response)
    return response


@router.post(
    "/refresh",
    response_model=TokenOut,
    responses={401: {"description": "Missing, expired or revoked refresh token"}},
)
async def refresh(
    session: SessionDep, response: Response, refresh_token: RefreshCookie = None
) -> TokenOut | JSONResponse:
    """Swap the refresh cookie for a new one and return a new access token."""
    if not refresh_token:
        return _refresh_failed()

    try:
        user_id, new_refresh_token = await auth_service.rotate_refresh_token(
            session, refresh_token
        )
    except auth_service.InvalidRefreshTokenError:
        return _refresh_failed()

    await session.commit()

    set_refresh_cookie(response, new_refresh_token)
    return TokenOut(access_token=create_access_token(user_id))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    session: SessionDep, response: Response, refresh_token: RefreshCookie = None
) -> None:
    """Revoke the refresh token and clear the cookie. Safe to call when logged out."""
    if refresh_token:
        await auth_service.revoke_refresh_token(session, refresh_token)
        await session.commit()

    clear_refresh_cookie(response)

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Cookie, HTTPException, Response, status
from fastapi.responses import JSONResponse

from app.db import SessionDep
from app.schemas.auth import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    ResetPasswordIn,
    TokenOut,
    UserOut,
)
from app.services import auth as auth_service
from app.services import password_reset as password_reset_service
from app.services.cookies import (
    REFRESH_COOKIE_NAME,
    clear_refresh_cookie,
    set_refresh_cookie,
)
from app.services.security import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

# The refresh token from the httpOnly cookie (None when the browser sent none)
RefreshCookie = Annotated[str | None, Cookie(alias=REFRESH_COOKIE_NAME)]


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    responses={409: {"description": "An account with this email already exists"}},
)
async def register(data: RegisterIn, session: SessionDep) -> UserOut:
    """Create an account. Does not log in: the user logs in next (POST /auth/login)."""
    try:
        user = await auth_service.register(session, data)
    except auth_service.EmailTakenError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        ) from exc

    await session.commit()
    return UserOut.model_validate(user)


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


@router.post("/forgot-password", status_code=status.HTTP_204_NO_CONTENT)
async def forgot_password(
    data: ForgotPasswordIn, session: SessionDep, background: BackgroundTasks
) -> None:
    """Email a one-time reset link (valid PASSWORD_RESET_EXPIRE_MINUTES).

    Always 204, whether or not the account exists, so it can't be used to find out
    which emails have accounts. The email is sent after the response.
    """
    request = await password_reset_service.request_reset(session, data.email)
    if request is None:
        return

    await session.commit()  # the link must exist before the email goes out
    background.add_task(password_reset_service.send_reset_email, request)


@router.post(
    "/reset-password",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={400: {"description": "The link is invalid, already used or expired"}},
)
async def reset_password(data: ResetPasswordIn, session: SessionDep) -> None:
    """Set a new password with the token from the reset email.

    The link works once. Every device is logged out; the user logs in again with
    the new password (POST /auth/login).
    """
    try:
        await password_reset_service.reset_password(
            session, data.token, data.new_password
        )
    except password_reset_service.InvalidResetTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This link is invalid or has expired",
        ) from exc

    await session.commit()

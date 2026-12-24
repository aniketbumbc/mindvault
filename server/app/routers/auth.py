from fastapi import APIRouter, HTTPException, Response, status

from app.db import SessionDep
from app.schemas.auth import LoginIn, RegisterIn, TokenOut
from app.services import auth as auth_service
from app.services.cookies import set_refresh_cookie
from app.services.security import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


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

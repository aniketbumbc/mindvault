"""Auth business logic: accounts, logins, refresh-token rotation.

Functions flush but do not commit: the router commits once per request, so an
operation and its refresh token land together. Exception: refresh-token reuse
commits the revoke-all itself before raising, so it is never rolled back.
"""

import uuid
from datetime import UTC, datetime, timedelta
from functools import cache

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models import RefreshToken, User
from app.schemas.auth import LoginIn, RegisterIn
from app.services.security import (
    hash_password,
    hash_refresh_token,
    new_refresh_token,
    verify_password,
)

# --- Errors and helpers -------------------------------------------------------


class EmailTakenError(Exception):
    """An account with this email already exists."""


class InvalidCredentialsError(Exception):
    """Wrong email or password (deliberately not saying which)."""


class InvalidRefreshTokenError(Exception):
    """The refresh token is unknown, expired or revoked."""


def normalize_email(email: str) -> str:
    return email.strip().lower()


def _now() -> datetime:
    return datetime.now(UTC)


@cache
def _dummy_password_hash() -> str:
    # Checked against when the email is unknown, so a login takes the same time
    # whether or not the account exists.
    return hash_password("not-a-real-password")


# --- Accounts -----------------------------------------------------------------


async def register(session: AsyncSession, data: RegisterIn) -> User:
    email = normalize_email(data.email)

    if await session.scalar(select(User.id).where(User.email == email)):
        raise EmailTakenError

    user = User(email=email, name=data.name, password_hash=hash_password(data.password))
    session.add(user)
    try:
        await session.flush()
    except IntegrityError as exc:  # two sign-ups with the same email at once
        await session.rollback()
        raise EmailTakenError from exc

    await session.refresh(user)  # load created_at set by the database
    return user


async def authenticate(session: AsyncSession, data: LoginIn) -> User:
    email = normalize_email(data.email)
    user = await session.scalar(select(User).where(User.email == email))

    if user is None:
        verify_password(data.password, _dummy_password_hash())
        raise InvalidCredentialsError
    if not verify_password(data.password, user.password_hash):
        raise InvalidCredentialsError
    return user


# --- Refresh tokens -----------------------------------------------------------


async def issue_refresh_token(session: AsyncSession, user_id: uuid.UUID) -> str:
    """Store a new refresh token's hash; return the raw token for the cookie."""
    token = new_refresh_token()
    session.add(
        RefreshToken(
            user_id=user_id,
            token_hash=hash_refresh_token(token),
            expires_at=_now() + timedelta(days=settings.refresh_token_expire_days),
        )
    )
    await session.flush()
    return token


async def rotate_refresh_token(
    session: AsyncSession, token: str
) -> tuple[uuid.UUID, str]:
    """Swap a valid refresh token for a new one. Returns (user_id, new token).

    A token that was already revoked means it was copied and used twice, so
    every refresh token of that user is revoked (log out everywhere).
    """
    row = await session.scalar(
        select(RefreshToken)
        .where(RefreshToken.token_hash == hash_refresh_token(token))
        .with_for_update()  # two refreshes with one token: only one wins
    )
    if row is None:
        raise InvalidRefreshTokenError

    if row.revoked_at is not None:
        await revoke_all_for_user(session, row.user_id)
        await session.commit()
        raise InvalidRefreshTokenError

    now = _now()
    if row.expires_at <= now:
        raise InvalidRefreshTokenError

    row.revoked_at = now
    new_token = await issue_refresh_token(session, row.user_id)
    return row.user_id, new_token


async def revoke_refresh_token(session: AsyncSession, token: str) -> None:
    """Revoke one token (logout). Unknown or already revoked tokens are ignored."""
    await session.execute(
        update(RefreshToken)
        .where(
            RefreshToken.token_hash == hash_refresh_token(token),
            RefreshToken.revoked_at.is_(None),
        )
        .values(revoked_at=_now())
    )


async def revoke_all_for_user(session: AsyncSession, user_id: uuid.UUID) -> None:
    await session.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=_now())
    )

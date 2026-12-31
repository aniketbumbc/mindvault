"""Forgot password: one-time reset links sent by email (STEPS.md, Step 12).

Functions flush but do not commit: the router commits once per request.
"""

import logging
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models import PasswordResetToken, User
from app.services.auth import normalize_email, revoke_all_for_user
from app.services.email import EmailError, send_email
from app.services.email_templates import password_reset_email
from app.services.security import hash_password, hash_reset_token, new_reset_token

logger = logging.getLogger(__name__)

# At most this many links per account per hour; further requests are silently ignored.
MAX_REQUESTS_PER_HOUR = 3


class InvalidResetTokenError(Exception):
    """The link is unknown, already used (or replaced by a newer one), or expired."""


@dataclass(frozen=True)
class ResetRequest:
    """A link to email: who it's for, and the raw token (only ever in the email)."""

    email: str
    name: str
    token: str


def _now() -> datetime:
    return datetime.now(UTC)


async def request_reset(session: AsyncSession, email: str) -> ResetRequest | None:
    """Create a reset link for this email, if it belongs to an account.

    Returns None (and does nothing) when there is no such account or the account
    has asked too often; the caller answers the same way in every case.
    """
    user = await session.scalar(
        select(User).where(User.email == normalize_email(email))
    )
    if user is None:
        return None

    now = _now()
    recent = await session.scalar(
        select(func.count())
        .select_from(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.created_at > now - timedelta(hours=1),
        )
    )
    if recent >= MAX_REQUESTS_PER_HOUR:
        logger.info("Password reset rate limit reached for user %s", user.id)
        return None

    await _cancel_open_links(session, user.id, now)
    token = new_reset_token()
    session.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=hash_reset_token(token),
            expires_at=now + timedelta(minutes=settings.password_reset_expire_minutes),
        )
    )
    await session.flush()
    return ResetRequest(email=user.email, name=user.name, token=token)


async def reset_password(session: AsyncSession, token: str, new_password: str) -> None:
    """Set a new password with a valid link. Raises InvalidResetTokenError.

    The link then stops working, any other open links are cancelled, and every
    refresh token is revoked, so all devices must log in again with the new password.
    """
    row = await session.scalar(
        select(PasswordResetToken)
        .where(PasswordResetToken.token_hash == hash_reset_token(token))
        .with_for_update()  # two clicks on one link: only one wins
    )
    now = _now()
    if row is None or row.used_at is not None or row.expires_at <= now:
        raise InvalidResetTokenError

    user = await session.get(User, row.user_id)
    if user is None:  # deleted account (its links are deleted too; just in case)
        raise InvalidResetTokenError

    user.password_hash = hash_password(new_password)
    await _cancel_open_links(session, user.id, now)  # includes this link
    await revoke_all_for_user(session, user.id)
    await session.flush()


async def _cancel_open_links(
    session: AsyncSession, user_id: uuid.UUID, now: datetime
) -> None:
    """Only the newest link works: mark older unused ones as used."""
    await session.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user_id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )


def reset_link(token: str) -> str:
    # The token goes after "#": browsers never send that part to a server, so it stays
    # out of server logs and Referer headers.
    return f"{settings.app_url.rstrip('/')}/reset-password#token={token}"


def reset_email(name: str, link: str) -> tuple[str, str, str]:
    """(subject, html, text) of the reset email (branded template)."""
    return password_reset_email(
        name=name, link=link, minutes=settings.password_reset_expire_minutes
    )


async def send_reset_email(request: ResetRequest) -> None:
    """Background task: send the email. Failures are logged, never shown to the user."""
    subject, html, text = reset_email(request.name, reset_link(request.token))
    try:
        await send_email(to=request.email, subject=subject, html=html, text=text)
    except EmailError:
        logger.exception("Could not send the password reset email")

"""Low-level auth helpers: password hashing, access tokens (JWT), refresh tokens."""

import hashlib
import secrets
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.config import settings

# --- Passwords (Argon2) -------------------------------------------------------

_password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    return _password_hash.verify(password, hashed)


# --- Access tokens (JWT) ------------------------------------------------------


class InvalidTokenError(Exception):
    """The access token is missing, malformed, badly signed or expired."""


def create_access_token(user_id: uuid.UUID) -> str:
    now = datetime.now(UTC)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_expire_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> uuid.UUID:
    """Return the user id in the token, or raise InvalidTokenError."""
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
            options={"require": ["sub", "iat", "exp"]},
        )
        return uuid.UUID(payload["sub"])
    except (jwt.InvalidTokenError, ValueError) as exc:
        raise InvalidTokenError from exc


# --- Refresh tokens -----------------------------------------------------------


def new_refresh_token() -> str:
    """A random token for the browser cookie (never stored as is)."""
    return secrets.token_urlsafe(32)


def hash_refresh_token(token: str) -> str:
    """SHA-256 hex (64 chars), stored in refresh_tokens.token_hash."""
    return hashlib.sha256(token.encode()).hexdigest()


# --- Password reset tokens ----------------------------------------------------


def new_reset_token() -> str:
    """A random token for the reset link in the email (never stored as is)."""
    return secrets.token_urlsafe(32)


def hash_reset_token(token: str) -> str:
    """SHA-256 hex (64 chars), stored in password_reset_tokens.token_hash."""
    return hashlib.sha256(token.encode()).hexdigest()

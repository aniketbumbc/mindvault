from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def to_asyncpg_url(url: str) -> str:
    """Turn a Neon connection string into one SQLAlchemy + asyncpg accepts.

    postgresql://...?sslmode=require&channel_binding=require
    -> postgresql+asyncpg://...?ssl=require
    """
    parts = urlsplit(url)
    scheme = (
        "postgresql+asyncpg"
        if parts.scheme in ("postgres", "postgresql")
        else parts.scheme
    )

    query = []
    for key, value in parse_qsl(parts.query):
        if key == "sslmode":
            query.append(("ssl", value))
        elif key != "channel_binding":  # not supported by asyncpg
            query.append((key, value))

    return urlunsplit(
        (scheme, parts.netloc, parts.path, urlencode(query), parts.fragment)
    )


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    app_env: str = "development"

    # Neon: pooled URL for the app, direct URL for Alembic
    database_url: str
    database_url_direct: str

    @field_validator("database_url", "database_url_direct")
    @classmethod
    def _use_asyncpg(cls, value: str) -> str:
        return to_asyncpg_url(value)

    # JWT
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 30

    # Refresh cookie
    cookie_secure: bool = False

    # Comma-separated list of allowed origins
    cors_origins: str = "http://localhost:3000"

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip() for origin in self.cors_origins.split(",") if origin.strip()
        ]

    # Web app address: builds links in emails (e.g. the password reset link)
    app_url: str = "http://localhost:3000"

    # Email (Resend). Without an API key, emails are written to the server log instead
    # of being sent (local development).
    email_api_key: str = ""
    email_from: str = "Manova <no-reply@manovabrain.com>"
    # Public site that hosts images used in emails (the logo). Mail apps can't load
    # localhost, so emails sent from a local server still use the live site's logo.
    email_assets_url: str = "https://manovabrain.com"

    # Password reset links stop working after this long
    password_reset_expire_minutes: int = 10

    @property
    def email_enabled(self) -> bool:
        return bool(self.email_api_key)


settings = Settings()

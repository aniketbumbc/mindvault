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


settings = Settings()

# Second Brain API (server)

FastAPI backend for mindvault. Uses Neon Postgres (SQLAlchemy async + asyncpg) and Alembic for migrations.

## Requirements

- Python 3.12
- [uv](https://docs.astral.sh/uv/)
- A Neon Postgres database

## Setup

Run these in `server/`:

```bash
uv sync                  # install packages into .venv
cp .env.example .env     # then fill in the values
```

In `.env`:

- `DATABASE_URL`: Neon's **pooled** connection string (host contains `-pooler`). Used by the app.
- `DATABASE_URL_DIRECT`: Neon's **direct** connection string (no `-pooler`). Used by Alembic.
- `JWT_SECRET`: generate one with `openssl rand -hex 32`.

Paste the Neon strings as they are. `app/config.py` converts them for asyncpg.

## Run

```bash
uv run uvicorn app.main:app --reload
```

- Health check (server and Neon): http://localhost:8000/health
- API docs: http://localhost:8000/docs

## Migrations (Alembic)

```bash
uv run alembic upgrade head                                     # apply all migrations
uv run alembic revision --autogenerate -m "create users table"  # create a migration from model changes
uv run alembic downgrade -1                                     # undo the last migration
uv run alembic current                                          # show the database's current revision
```

- Import every new model in `app/models/__init__.py`, or autogenerate won't see it.
- Review each generated file in `alembic/versions/` before applying it.

## Lint

```bash
uv run ruff check .
uv run ruff format .
```

## Folder layout

```
server/
  app/
    main.py      # FastAPI app, CORS, routers
    config.py    # settings from .env
    db.py        # Neon engine, session per request (SessionDep)
    models/      # tables (SQLAlchemy)
    schemas/     # request/response shapes (Pydantic)
    routers/     # endpoints: health, ...
    services/    # business logic
  alembic/       # migrations (versions/ holds the migration files)
  alembic.ini
  .env.example
```

import asyncio
import contextlib
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import engine
from app.routers import auth, goals, health, ideas, lists, me, notes, search, stats
from app.services.trash_cleanup import run_trash_cleanup


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    # Background jobs start with the server and stop with it.
    cleanup = asyncio.create_task(run_trash_cleanup())
    yield
    cleanup.cancel()
    with contextlib.suppress(asyncio.CancelledError):
        await cleanup
    await engine.dispose()


# API docs (/docs, /redoc, /openapi.json) only outside production.
_docs = settings.app_env != "production"
app = FastAPI(
    title="Manova API",
    lifespan=lifespan,
    docs_url="/docs" if _docs else None,
    redoc_url="/redoc" if _docs else None,
    openapi_url="/openapi.json" if _docs else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,  # needed for the httpOnly refresh cookie
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers are added here as they are built (auth, notes, ...).
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(me.router)
app.include_router(notes.router)
app.include_router(stats.router)
app.include_router(goals.router)
app.include_router(ideas.router)
app.include_router(lists.router)
app.include_router(search.router)

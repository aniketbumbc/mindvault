"""Personal ideas inbox: list, create, replace, delete. Every query is filtered by user."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Idea
from app.schemas.idea import IdeaIn


class IdeaNotFoundError(Exception):
    """No such idea for this user."""


async def list_ideas(session: AsyncSession, user_id: uuid.UUID) -> list[Idea]:
    """All of the user's ideas: pinned first, then newest first (as the client shows them)."""
    rows = await session.scalars(
        select(Idea)
        .where(Idea.user_id == user_id)
        .order_by(Idea.pinned.desc(), Idea.created_at.desc(), Idea.id.desc())
    )
    return list(rows)


async def get(session: AsyncSession, user_id: uuid.UUID, idea_id: uuid.UUID) -> Idea:
    idea = await session.scalar(
        select(Idea).where(Idea.id == idea_id, Idea.user_id == user_id)
    )
    if idea is None:
        raise IdeaNotFoundError
    return idea


async def create(session: AsyncSession, user_id: uuid.UUID, data: IdeaIn) -> Idea:
    idea = Idea(user_id=user_id, **data.model_dump())
    session.add(idea)
    await session.flush()
    await session.refresh(idea)  # load created_at / updated_at set by the database
    return idea


async def update(
    session: AsyncSession, user_id: uuid.UUID, idea_id: uuid.UUID, data: IdeaIn
) -> Idea:
    """Replace every field (PUT): text, tags, status and pinned."""
    idea = await get(session, user_id, idea_id)
    for field, value in data.model_dump().items():
        setattr(idea, field, value)
    idea.updated_at = datetime.now(UTC)
    await session.flush()
    return idea


async def delete(session: AsyncSession, user_id: uuid.UUID, idea_id: uuid.UUID) -> None:
    idea = await get(session, user_id, idea_id)
    await session.delete(idea)
    await session.flush()

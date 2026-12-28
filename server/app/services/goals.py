"""Personal goals: list, create, replace, delete. Every query is filtered by user."""

import uuid
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Goal
from app.schemas.goal import GoalIn


class GoalNotFoundError(Exception):
    """No such goal for this user."""


async def list_goals(session: AsyncSession, user_id: uuid.UUID) -> list[Goal]:
    """All of the user's goals, oldest first (the client sorts by due date / done)."""
    rows = await session.scalars(
        select(Goal).where(Goal.user_id == user_id).order_by(Goal.created_at, Goal.id)
    )
    return list(rows)


async def get(session: AsyncSession, user_id: uuid.UUID, goal_id: uuid.UUID) -> Goal:
    goal = await session.scalar(
        select(Goal).where(Goal.id == goal_id, Goal.user_id == user_id)
    )
    if goal is None:
        raise GoalNotFoundError
    return goal


async def create(session: AsyncSession, user_id: uuid.UUID, data: GoalIn) -> Goal:
    goal = Goal(user_id=user_id, **data.model_dump())
    session.add(goal)
    await session.flush()
    await session.refresh(goal)  # load created_at / updated_at set by the database
    return goal


async def update(
    session: AsyncSession, user_id: uuid.UUID, goal_id: uuid.UUID, data: GoalIn
) -> Goal:
    """Replace every field (PUT)."""
    goal = await get(session, user_id, goal_id)
    for field, value in data.model_dump().items():
        setattr(goal, field, value)
    goal.updated_at = datetime.now(UTC)
    await session.flush()
    return goal


async def delete(session: AsyncSession, user_id: uuid.UUID, goal_id: uuid.UUID) -> None:
    goal = await get(session, user_id, goal_id)
    await session.delete(goal)
    await session.flush()

"""Personal goals: /goals. Every query is filtered by the logged-in user."""

import uuid

from fastapi import APIRouter, HTTPException, Response, status

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.goal import GoalIn, GoalOut
from app.services import goals as goals_service

router = APIRouter(prefix="/goals", tags=["goals"])

_NOT_FOUND = {404: {"description": "No such goal"}}


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Goal not found")


@router.get("", response_model=list[GoalOut])
async def list_goals(user: CurrentUser, session: SessionDep) -> list[GoalOut]:
    """All of the user's goals, oldest first."""
    goals = await goals_service.list_goals(session, user.id)
    return [GoalOut.model_validate(g) for g in goals]


@router.post("", status_code=status.HTTP_201_CREATED, response_model=GoalOut)
async def create_goal(data: GoalIn, user: CurrentUser, session: SessionDep) -> GoalOut:
    goal = await goals_service.create(session, user.id, data)
    await session.commit()
    return GoalOut.model_validate(goal)


@router.put("/{goal_id}", response_model=GoalOut, responses=_NOT_FOUND)
async def update_goal(
    goal_id: uuid.UUID, data: GoalIn, user: CurrentUser, session: SessionDep
) -> GoalOut:
    """Replace the goal (send every field, as from the edit form or a progress change)."""
    try:
        goal = await goals_service.update(session, user.id, goal_id, data)
    except goals_service.GoalNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return GoalOut.model_validate(goal)


@router.delete(
    "/{goal_id}", status_code=status.HTTP_204_NO_CONTENT, responses=_NOT_FOUND
)
async def delete_goal(
    goal_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> Response:
    """Delete the goal for good (goals have no trash)."""
    try:
        await goals_service.delete(session, user.id, goal_id)
    except goals_service.GoalNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

"""Personal ideas inbox: /ideas. Every query is filtered by the logged-in user."""

import uuid

from fastapi import APIRouter, HTTPException, Response, status

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.idea import IdeaIn, IdeaOut
from app.services import ideas as ideas_service

router = APIRouter(prefix="/ideas", tags=["ideas"])

_NOT_FOUND = {404: {"description": "No such idea"}}


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Idea not found")


@router.get("", response_model=list[IdeaOut])
async def list_ideas(user: CurrentUser, session: SessionDep) -> list[IdeaOut]:
    """All of the user's ideas: pinned first, then newest first."""
    ideas = await ideas_service.list_ideas(session, user.id)
    return [IdeaOut.model_validate(i) for i in ideas]


@router.post("", status_code=status.HTTP_201_CREATED, response_model=IdeaOut)
async def create_idea(data: IdeaIn, user: CurrentUser, session: SessionDep) -> IdeaOut:
    idea = await ideas_service.create(session, user.id, data)
    await session.commit()
    return IdeaOut.model_validate(idea)


@router.put("/{idea_id}", response_model=IdeaOut, responses=_NOT_FOUND)
async def update_idea(
    idea_id: uuid.UUID, data: IdeaIn, user: CurrentUser, session: SessionDep
) -> IdeaOut:
    """Replace the idea: edit text or tags, change status, pin or unpin."""
    try:
        idea = await ideas_service.update(session, user.id, idea_id, data)
    except ideas_service.IdeaNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return IdeaOut.model_validate(idea)


@router.delete(
    "/{idea_id}", status_code=status.HTTP_204_NO_CONTENT, responses=_NOT_FOUND
)
async def delete_idea(
    idea_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> Response:
    """Delete the idea for good (ideas have no trash)."""
    try:
        await ideas_service.delete(session, user.id, idea_id)
    except ideas_service.IdeaNotFoundError as exc:
        raise _not_found() from exc
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

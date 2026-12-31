from typing import Annotated

from fastapi import APIRouter, Query

from app.db import SessionDep
from app.deps import CurrentUser
from app.schemas.note import Workspace
from app.schemas.search import SearchHitOut, SearchResults
from app.services import search as search_service

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
async def search(
    user: CurrentUser,
    session: SessionDep,
    q: Annotated[str, Query(min_length=1, max_length=200, description="Words to find")],
    workspace: Annotated[
        Workspace | None, Query(description="Leave out to search both spaces")
    ] = None,
    limit: Annotated[int, Query(ge=1, le=search_service.MAX_RESULTS)] = 20,
) -> SearchResults:
    """Your notes matching `q` in title, tags or text, best first. Notes in the bin are skipped."""
    hits = await search_service.search_notes(session, user.id, q, workspace, limit)
    return SearchResults(
        query=q,
        results=[
            SearchHitOut(
                id=h.note.id,
                kind=h.note.kind,
                workspace=h.note.workspace,
                title=h.note.title,
                tags=h.note.tags,
                bookmarked=h.note.bookmarked,
                created_at=h.note.created_at,
                updated_at=h.note.updated_at,
                snippet=h.snippet,
            )
            for h in hits
        ],
    )

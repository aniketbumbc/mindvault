"""Timeline and dashboard figures: /stats/heatmap, /stats/week, /tags, /todos/open.

`/notes/recent` lives in the notes router (it returns notes). No /stats prefix
here, because /tags and /todos/open sit at the top level.
"""

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query

from app.db import SessionDep
from app.deps import CurrentUser, TimezoneDep
from app.schemas.note import NoteKind, Workspace
from app.schemas.stats import (
    HeatmapOut,
    OpenTodoOut,
    OpenTodosOut,
    TagsOut,
    WeekDayOut,
    WeekOut,
)
from app.services import stats as stats_service

router = APIRouter(tags=["stats"])

WorkspaceQuery = Annotated[
    list[Workspace] | None,
    Query(description="Repeat for both: ?workspace=work&workspace=personal"),
]


@router.get("/stats/heatmap", response_model=HeatmapOut)
async def get_heatmap(
    user: CurrentUser,
    session: SessionDep,
    tz: TimezoneDep,
    year: Annotated[int, Query(ge=2000, le=2100)],
    workspace: WorkspaceQuery = None,
    kind: NoteKind | None = None,
    tag: str | None = None,
    bookmarked: bool | None = None,
) -> HeatmapOut:
    """Notes per day for the Timeline heatmap, in the user's local days.

    Takes the same filters as GET /notes, so the heatmap matches the list.
    """
    counts = await stats_service.heatmap(
        session,
        user.id,
        year=year,
        tz=tz,
        workspaces=workspace,
        kind=kind,
        tag=tag,
        bookmarked=bookmarked,
    )
    return HeatmapOut(year=year, counts=counts)


@router.get("/stats/week", response_model=WeekOut)
async def get_week(
    user: CurrentUser,
    session: SessionDep,
    tz: TimezoneDep,
    workspace: WorkspaceQuery = None,
    today: Annotated[
        date | None,
        Query(
            alias="date", description="The user's local today (default: today in tz)"
        ),
    ] = None,
) -> WeekOut:
    """This week for the Home week calendar and stats: per-day counts, notes, bookmarks, streak."""
    summary = await stats_service.week(
        session,
        user.id,
        today=today or stats_service.today_in(tz),
        tz=tz,
        workspaces=workspace,
    )
    return WeekOut(
        days=[WeekDayOut(date=d, count=n) for d, n in summary.days],
        notes=summary.notes,
        bookmarks=summary.bookmarks,
        streak=summary.streak,
    )


@router.get("/todos/open", response_model=OpenTodosOut)
async def get_open_todos(
    user: CurrentUser, session: SessionDep, workspace: WorkspaceQuery = None
) -> OpenTodosOut:
    """Every unticked checklist item across the user's notes, for the Home to-dos card.

    Tick one with PATCH /notes/{note_id}/todos/{index}.
    """
    todos = await stats_service.open_todos(session, user.id, workspaces=workspace)
    return OpenTodosOut(
        todos=[
            OpenTodoOut(
                note_id=t.note_id, note_title=t.note_title, index=t.index, text=t.text
            )
            for t in todos
        ],
        total=len(todos),
    )


@router.get("/tags", response_model=TagsOut)
async def get_tags(
    user: CurrentUser, session: SessionDep, workspace: WorkspaceQuery = None
) -> TagsOut:
    """Every tag on the user's active notes, A–Z, for the Timeline tag filter."""
    return TagsOut(
        tags=await stats_service.tags(session, user.id, workspaces=workspace)
    )

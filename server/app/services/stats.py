"""Timeline and dashboard figures, computed in SQL (Step 5).

Every figure counts the same notes the lists show (`notes.note_filters`), and
works in the user's local days: `tz` is an IANA zone checked by `TimezoneDep`.
"""

import uuid
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import Date, cast, func, select
from sqlalchemy.dialects.postgresql import JSONPATH
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.elements import ColumnElement

from app.models import Note
from app.services.note_content import find_checklist_items
from app.services.notes import note_filters


def local_day(tz: str) -> ColumnElement[date]:
    """A note's creation day in the user's timezone: (created_at AT TIME ZONE :tz)::date.

    `func.timezone(tz, ts)` is Postgres's AT TIME ZONE; `tz` is sent as a bound
    parameter, never pasted into the SQL.
    """
    return cast(func.timezone(tz, Note.created_at), Date)


def _local_midnight(day: date, tz: str) -> datetime:
    """Start of `day` in the user's timezone, as an aware datetime (for created_at ranges)."""
    return datetime(day.year, day.month, day.day, tzinfo=ZoneInfo(tz))


async def heatmap(
    session: AsyncSession,
    user_id: uuid.UUID,
    *,
    year: int,
    tz: str,
    workspaces: list[str] | None = None,
    kind: str | None = None,
    tag: str | None = None,
    bookmarked: bool | None = None,
) -> dict[str, int]:
    """Notes per local day in `year`: {"YYYY-MM-DD": count}, empty days left out."""
    day = local_day(tz)
    query = (
        select(day, func.count())
        .where(
            *note_filters(
                user_id,
                workspaces=workspaces,
                kind=kind,
                tag=tag,
                bookmarked=bookmarked,
            ),
            # The year's bounds in local time; a created_at range can use the index.
            Note.created_at >= _local_midnight(date(year, 1, 1), tz),
            Note.created_at < _local_midnight(date(year + 1, 1, 1), tz),
        )
        .group_by(day)
    )
    rows = await session.execute(query)
    return {d.isoformat(): n for d, n in rows.all()}


STREAK_MAX_DAYS = 367  # look back at most this far (a year and a bit)


@dataclass
class WeekSummary:
    days: list[tuple[date, int]]
    notes: int
    bookmarks: int
    streak: int


def today_in(tz: str) -> date:
    return datetime.now(ZoneInfo(tz)).date()


async def week(
    session: AsyncSession,
    user_id: uuid.UUID,
    *,
    today: date,
    tz: str,
    workspaces: list[str] | None = None,
) -> WeekSummary:
    """This week (Mon–Sun around `today`) per local day, plus notes, bookmarks, streak."""
    monday = today - timedelta(days=today.weekday())
    filters = note_filters(user_id, workspaces=workspaces)
    day = local_day(tz)

    # One row per local day this week: (day, notes, bookmarked notes).
    week_rows = await session.execute(
        select(day, func.count(), func.count().filter(Note.bookmarked))
        .where(
            *filters,
            Note.created_at >= _local_midnight(monday, tz),
            Note.created_at < _local_midnight(monday + timedelta(days=7), tz),
        )
        .group_by(day)
    )
    per_day: dict[date, tuple[int, int]] = {d: (n, b) for d, n, b in week_rows.all()}
    days = [
        (monday + timedelta(days=i), per_day.get(monday + timedelta(days=i), (0, 0))[0])
        for i in range(7)
    ]

    # Distinct local days with a note, newest first, up to today.
    recent_days = set(
        await session.scalars(
            select(day)
            .where(
                *filters,
                Note.created_at
                >= _local_midnight(today - timedelta(days=STREAK_MAX_DAYS), tz),
                Note.created_at < _local_midnight(today + timedelta(days=1), tz),
            )
            .distinct()
        )
    )
    cursor = today if today in recent_days else today - timedelta(days=1)
    streak = 0
    while cursor in recent_days:
        streak += 1
        cursor -= timedelta(days=1)

    return WeekSummary(
        days=days,
        notes=sum(n for n, _ in per_day.values()),
        bookmarks=sum(b for _, b in per_day.values()),
        streak=streak,
    )


# Any checklist item anywhere in a Tiptap document.
_HAS_TASK_ITEM = '$.** ? (@.type == "taskItem")'


@dataclass
class OpenTodo:
    note_id: uuid.UUID
    note_title: str
    index: int
    text: str


async def open_todos(
    session: AsyncSession,
    user_id: uuid.UUID,
    *,
    workspaces: list[str] | None = None,
) -> list[OpenTodo]:
    """Every unticked, non-empty checklist item, most recently edited notes first.

    Postgres keeps only text notes that contain a checklist item; the items are
    then read with the same rules as the client (note_content.py).
    """
    rows = await session.execute(
        select(Note.id, Note.title, Note.content)
        .where(
            *note_filters(user_id, workspaces=workspaces, kind="text"),
            func.jsonb_path_exists(Note.content, cast(_HAS_TASK_ITEM, JSONPATH)),
        )
        .order_by(Note.updated_at.desc(), Note.id.desc())
    )
    return [
        OpenTodo(note_id=note_id, note_title=title, index=item.index, text=item.text)
        for note_id, title, content in rows.all()
        for item in find_checklist_items(content)
        if not item.checked and item.text
    ]


async def tags(
    session: AsyncSession,
    user_id: uuid.UUID,
    *,
    workspaces: list[str] | None = None,
) -> list[str]:
    """Every tag used on the user's active notes, once each, A–Z."""
    used = (
        select(func.unnest(Note.tags).label("tag"))
        .where(*note_filters(user_id, workspaces=workspaces))
        .subquery()
    )
    return list(
        await session.scalars(select(used.c.tag).distinct().order_by(used.c.tag))
    )

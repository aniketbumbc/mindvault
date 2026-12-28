"""Response shapes for the stats endpoints (Step 5)."""

import uuid
from datetime import date

from app.schemas.base import ApiModel


class HeatmapOut(ApiModel):
    year: int
    # "YYYY-MM-DD" (the user's local day) -> notes created that day; empty days are left out
    counts: dict[str, int]


class WeekDayOut(ApiModel):
    date: date
    count: int


class WeekOut(ApiModel):
    days: list[WeekDayOut]  # Mon–Sun of the week containing `date`, in local days
    notes: int  # notes created this week
    bookmarks: int  # of those, how many are bookmarked
    # Local days in a row with a note, up to `date` (or the day before if none yet today)
    streak: int


class OpenTodoOut(ApiModel):
    note_id: uuid.UUID
    note_title: str
    index: (
        int  # position among the note's checklist items (for PATCH .../todos/{index})
    )
    text: str


class OpenTodosOut(ApiModel):
    todos: list[OpenTodoOut]  # every open to-do, most recently edited notes first
    total: int


class TagsOut(ApiModel):
    tags: list[str]  # every tag on the user's active notes, once each, A–Z

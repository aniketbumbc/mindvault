"""Request and response shapes for /goals (Personal only)."""

import uuid
from datetime import date, datetime
from typing import Annotated

from pydantic import Field, StringConstraints

from app.schemas.base import ApiModel

GoalTitle = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]
Unit = Annotated[str, StringConstraints(strip_whitespace=True, max_length=30)]


class GoalIn(ApiModel):
    """POST /goals and PUT /goals/{id} (a PUT replaces every field)."""

    title: GoalTitle
    current: Annotated[float, Field(ge=0)] = 0
    target: Annotated[float, Field(gt=0)]
    unit: Unit = ""  # "books", "km", "%", ...
    due_date: date | None = None


class GoalOut(ApiModel):
    id: uuid.UUID
    title: str
    current: float
    target: float
    unit: str
    due_date: date | None
    created_at: datetime
    updated_at: datetime

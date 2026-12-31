"""Request and response shapes for /goals (Personal only)."""

import uuid
from datetime import datetime
from typing import Annotated

from pydantic import StringConstraints

from app.schemas.base import ApiModel

GoalTitle = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]


class GoalIn(ApiModel):
    """POST /goals and PUT /goals/{id} (a PUT replaces every field)."""

    title: GoalTitle
    done: bool = False


class GoalOut(ApiModel):
    id: uuid.UUID
    title: str
    done: bool
    created_at: datetime
    updated_at: datetime

"""Request and response shapes for /ideas (Personal only)."""

import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import Field, StringConstraints

from app.schemas.base import ApiModel
from app.schemas.note import Tags

IdeaStatus = Literal["new", "exploring", "parked"]
IdeaText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)
]


class IdeaIn(ApiModel):
    """POST /ideas and PUT /ideas/{id} (a PUT replaces every field)."""

    text: IdeaText
    tags: Tags = Field(default_factory=list)  # cleaned like note tags
    status: IdeaStatus = "new"
    pinned: bool = False


class IdeaOut(ApiModel):
    id: uuid.UUID
    text: str
    tags: list[str]
    status: IdeaStatus
    pinned: bool
    created_at: datetime
    updated_at: datetime

"""Request and response shapes for /lists and their items (Personal only)."""

import uuid
from datetime import datetime
from typing import Annotated

from pydantic import StringConstraints, model_validator

from app.schemas.base import ApiModel

ListName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)
]
ItemText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
]


class ListIn(ApiModel):
    """POST /lists and PATCH /lists/{id} (rename)."""

    name: ListName


class ListItemCreate(ApiModel):
    text: ItemText


class ListItemUpdate(ApiModel):
    """PATCH /lists/{id}/items/{item_id}: change the text, tick it, or both."""

    text: ItemText | None = None
    done: bool | None = None

    @model_validator(mode="after")
    def _something_to_change(self) -> "ListItemUpdate":
        if self.text is None and self.done is None:
            raise ValueError("send `text`, `done`, or both")
        return self


class ListItemOut(ApiModel):
    id: uuid.UUID
    text: str
    done: bool
    created_at: datetime


class ListOut(ApiModel):
    id: uuid.UUID
    name: str
    items: list[ListItemOut]  # newest first
    created_at: datetime
    updated_at: datetime


class ItemsCleared(ApiModel):
    deleted: int  # how many ticked items "Clear ticked" removed

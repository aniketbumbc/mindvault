import uuid
from datetime import datetime

from app.schemas.base import ApiModel
from app.schemas.note import NoteKind, Workspace


class SearchHitOut(ApiModel):
    """A matching note, without its content (open /notes/{id} for that)."""

    id: uuid.UUID
    kind: NoteKind
    workspace: Workspace
    title: str
    tags: list[str]
    bookmarked: bool
    created_at: datetime
    updated_at: datetime
    # Piece of the note's text with each match wrapped in ⟪ ⟫ (render as text, not HTML).
    # None when only the title or tags matched, and for drawings.
    snippet: str | None


class SearchResults(ApiModel):
    query: str
    results: list[SearchHitOut]

"""Request and response shapes for /notes. JSON field names are snake_case."""

import json
import uuid
from datetime import datetime
from typing import Annotated, Any, Literal

from pydantic import AfterValidator, BeforeValidator, Field, StringConstraints

from app.models import Note
from app.schemas.base import ApiModel

Workspace = Literal["work", "personal"]
NoteKind = Literal["text", "drawing"]

Title = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]


def _normalize_tags(tags: list[str]) -> list[str]:
    """Trim, drop a leading '#', lowercase, drop empties and duplicates (keep order)."""
    cleaned = (t.strip().removeprefix("#").strip().lower() for t in tags)
    return list(dict.fromkeys(t for t in cleaned if t))


Tag = Annotated[str, StringConstraints(max_length=50)]
Tags = Annotated[list[Tag], Field(max_length=30), AfterValidator(_normalize_tags)]


def _tiptap_doc(value: dict[str, Any]) -> dict[str, Any]:
    if value.get("type") != "doc":
        raise ValueError('must be a Tiptap document ({"type": "doc", ...})')
    return value


TiptapDoc = Annotated[dict[str, Any], AfterValidator(_tiptap_doc)]


def _parse_scene(value: Any) -> Any:
    # The client has the scene as a JSON string (serializeAsJSON); accept both.
    if isinstance(value, str):
        try:
            return json.loads(value)
        except json.JSONDecodeError as exc:
            raise ValueError("scene is not valid JSON") from exc
    return value


Scene = Annotated[dict[str, Any], BeforeValidator(_parse_scene)]


# --- Create / update ----------------------------------------------------------
# Fields the client may also send but the server ignores: id, bookmarked, plain_text
# (the server builds plain_text from content).


class TextNoteCreate(ApiModel):
    kind: Literal["text"]
    workspace: Workspace
    title: Title = ""
    content: TiptapDoc
    tags: Tags = Field(default_factory=list)


class DrawingNoteCreate(ApiModel):
    kind: Literal["drawing"]
    workspace: Workspace
    title: Title = ""
    scene: Scene
    tags: Tags = Field(default_factory=list)  # e.g. "journal" for a drawn journal entry


NoteCreate = Annotated[TextNoteCreate | DrawingNoteCreate, Field(discriminator="kind")]


class TextNoteUpdate(TextNoteCreate):
    # The updated_at the client last saw; a mismatch means a save conflict (409).
    updated_at: datetime


class DrawingNoteUpdate(DrawingNoteCreate):
    updated_at: datetime


NoteUpdate = Annotated[TextNoteUpdate | DrawingNoteUpdate, Field(discriminator="kind")]


class BookmarkUpdate(ApiModel):
    bookmarked: bool


class TodoUpdate(ApiModel):
    checked: bool


# --- Responses ----------------------------------------------------------------


class _NoteOutBase(ApiModel):
    id: uuid.UUID
    workspace: Workspace
    title: str
    bookmarked: bool
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None = None  # set only for notes in the trash


class TextNoteOut(_NoteOutBase):
    kind: Literal["text"] = "text"
    content: dict[str, Any]
    plain_text: str
    tags: list[str]


class DrawingNoteOut(_NoteOutBase):
    kind: Literal["drawing"] = "drawing"
    scene: dict[str, Any]
    tags: list[str]


NoteOut = Annotated[TextNoteOut | DrawingNoteOut, Field(discriminator="kind")]


class NotePage(ApiModel):
    notes: list[NoteOut]
    next_cursor: str | None  # pass as ?cursor= for the next page; None = last page


class NoteConflict(ApiModel):
    """409 body for PUT /notes/{id}: the save was refused, here is the current note."""

    detail: str
    note: NoteOut


class TrashEmptied(ApiModel):
    deleted: int  # how many notes were permanently deleted


def to_note_out(note: Note) -> TextNoteOut | DrawingNoteOut:
    """A Note row as its API shape (drawings expose `content` as `scene`)."""
    common = {
        "id": note.id,
        "workspace": note.workspace,
        "title": note.title,
        "bookmarked": note.bookmarked,
        "created_at": note.created_at,
        "updated_at": note.updated_at,
        "deleted_at": note.deleted_at,
    }
    if note.kind == "drawing":
        return DrawingNoteOut(**common, scene=note.content, tags=note.tags)
    return TextNoteOut(
        **common, content=note.content, plain_text=note.plain_text, tags=note.tags
    )

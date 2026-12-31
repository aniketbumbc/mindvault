import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Computed,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, TSVECTOR
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base

WORKSPACES = ("work", "personal")
NOTE_KINDS = ("text", "drawing")

# Full-text search: title counts most (A), then tags (B), then the note's text (C).
# notes_tags_text() is an IMMUTABLE array_to_string, created in the migration.
SEARCH_VECTOR_SQL = (
    "setweight(to_tsvector('english', title), 'A') || "
    "setweight(to_tsvector('english', notes_tags_text(tags::text[])), 'B') || "
    "setweight(to_tsvector('english', plain_text), 'C')"
)


class Note(Base):
    __tablename__ = "notes"
    __table_args__ = (
        CheckConstraint(f"workspace IN {WORKSPACES}", name="workspace"),
        CheckConstraint(f"kind IN {NOTE_KINDS}", name="kind"),
        # Timeline, paging and day/week/month ranges (active notes only)
        Index(
            "ix_notes_user_id_workspace_created_at",
            "user_id",
            "workspace",
            "created_at",
            postgresql_where=text("deleted_at IS NULL"),
        ),
        # "Recently edited" on Home (active notes only)
        Index(
            "ix_notes_user_id_updated_at",
            "user_id",
            "updated_at",
            postgresql_where=text("deleted_at IS NULL"),
        ),
        # Trash list and the 30-day auto-empty (trashed notes only)
        Index(
            "ix_notes_user_id_deleted_at",
            "user_id",
            "deleted_at",
            postgresql_where=text("deleted_at IS NOT NULL"),
        ),
        # Tag filter: tags @> ARRAY['x']
        Index("ix_notes_tags", "tags", postgresql_using="gin"),
        # Search (active notes only)
        Index(
            "ix_notes_search",
            "search",
            postgresql_using="gin",
            postgresql_where=text("deleted_at IS NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE")
    )
    workspace: Mapped[str] = mapped_column(String(16))
    kind: Mapped[str] = mapped_column(String(16))
    title: Mapped[str] = mapped_column(String(200), server_default="")
    bookmarked: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    # Text note: Tiptap document. Drawing: Excalidraw scene (parsed JSON).
    content: Mapped[dict[str, Any]] = mapped_column(JSONB)
    # Built by the server from `content` (text notes only); search, previews, Ask
    plain_text: Mapped[str] = mapped_column(Text, server_default="")
    tags: Mapped[list[str]] = mapped_column(
        ARRAY(String(50)), server_default=text("'{}'")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # Set by the service on real edits (not on to-do ticks); used for save conflicts
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # Empty = active; set = in the trash (emptied automatically after 30 days)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # Filled by Postgres (never written by the app); deferred so normal reads skip it
    search: Mapped[str] = mapped_column(
        TSVECTOR, Computed(SEARCH_VECTOR_SQL, persisted=True), deferred=True
    )

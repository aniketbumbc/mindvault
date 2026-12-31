"""add notes search vector

Revision ID: 20396816350f
Revises: a0f043d9a73b
Create Date: 2026-12-31 20:42:30.063091

"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

# Copied from app.models.note.SEARCH_VECTOR_SQL, so this migration never changes.
SEARCH_VECTOR_SQL = (
    "setweight(to_tsvector('english', title), 'A') || "
    "setweight(to_tsvector('english', notes_tags_text(tags::text[])), 'B') || "
    "setweight(to_tsvector('english', plain_text), 'C')"
)

# revision identifiers, used by Alembic.
revision: str = "20396816350f"
down_revision: str | Sequence[str] | None = "a0f043d9a73b"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    # array_to_string is only STABLE, and a generated column needs IMMUTABLE parts.
    op.execute(
        """
        CREATE FUNCTION notes_tags_text(tags text[]) RETURNS text
        LANGUAGE sql IMMUTABLE PARALLEL SAFE
        AS $$ SELECT array_to_string(tags, ' ') $$
        """
    )
    # Postgres fills it from title (A), tags (B) and text (C) on every insert/update,
    # existing rows included.
    op.add_column(
        "notes",
        sa.Column(
            "search",
            postgresql.TSVECTOR(),
            sa.Computed(SEARCH_VECTOR_SQL, persisted=True),
            nullable=False,
        ),
    )
    op.create_index(
        "ix_notes_search",
        "notes",
        ["search"],
        postgresql_using="gin",
        postgresql_where=sa.text("deleted_at IS NULL"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(
        "ix_notes_search",
        table_name="notes",
        postgresql_using="gin",
        postgresql_where=sa.text("deleted_at IS NULL"),
    )
    op.drop_column("notes", "search")
    op.execute("DROP FUNCTION notes_tags_text(text[])")

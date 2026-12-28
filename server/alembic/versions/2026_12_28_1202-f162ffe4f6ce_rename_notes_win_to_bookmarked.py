"""rename notes win to bookmarked

Revision ID: f162ffe4f6ce
Revises: 770f1fbe7a09
Create Date: 2026-12-28 12:02:56.918275

"""

from collections.abc import Sequence

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "f162ffe4f6ce"
down_revision: str | Sequence[str] | None = "770f1fbe7a09"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    # A rename keeps every note's value (autogenerate would drop and re-add).
    op.alter_column("notes", "win", new_column_name="bookmarked")


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column("notes", "bookmarked", new_column_name="win")

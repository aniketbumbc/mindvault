"""simplify goals to title and done

Revision ID: 791bc2316fca
Revises: f82a12af5242
Create Date: 2026-12-31 12:20:33.146566

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "791bc2316fca"
down_revision: str | Sequence[str] | None = "f82a12af5242"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    # Goals become a name with a done tick: no progress, unit or due date.
    op.add_column(
        "goals", sa.Column("done", sa.Boolean(), server_default="false", nullable=False)
    )
    # Keep what users had: a goal that reached its target starts as done.
    op.execute("UPDATE goals SET done = true WHERE current >= target")
    # Dropping the columns also drops their check constraints.
    op.drop_column("goals", "target")
    op.drop_column("goals", "unit")
    op.drop_column("goals", "current")
    op.drop_column("goals", "due_date")


def downgrade() -> None:
    """Downgrade schema."""
    # Existing rows need values: every goal gets target 1, and done goals current 1 (1 of 1).
    op.add_column("goals", sa.Column("due_date", sa.Date(), nullable=True))
    op.add_column(
        "goals",
        sa.Column("current", sa.Double(), server_default="0", nullable=False),
    )
    op.add_column(
        "goals",
        sa.Column("unit", sa.String(length=30), server_default="", nullable=False),
    )
    op.add_column(
        "goals",
        sa.Column("target", sa.Double(), server_default="1", nullable=False),
    )
    op.alter_column("goals", "target", server_default=None)
    op.execute("UPDATE goals SET current = 1 WHERE done")
    op.create_check_constraint(op.f("ck_goals_target_positive"), "goals", "target > 0")
    op.create_check_constraint(
        op.f("ck_goals_current_not_negative"), "goals", "current >= 0"
    )
    op.drop_column("goals", "done")

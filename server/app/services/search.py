"""Full-text search over a user's notes (title, tags and text; notes in the bin are skipped).

Uses the generated `notes.search` column (title A, tags B, text C) and its GIN index.
Every word the user types must match; the last one may be the start of a word ("mil" finds
"milk"). Words are stemmed in English, so "running" also finds "run" and "runs".
"""

import re
import uuid
from dataclasses import dataclass

from sqlalchemy import func, literal, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import load_only

from app.models import Note

MAX_RESULTS = 50
MAX_WORDS = 8

# Around each matched word in a snippet. Rare characters, so they never clash with note text;
# the client splits on them to bold the match (never render the snippet as HTML).
HIGHLIGHT_START = "⟪"
HIGHLIGHT_END = "⟫"

_HEADLINE_OPTIONS = (
    f"StartSel={HIGHLIGHT_START}, StopSel={HIGHLIGHT_END}, "
    "MaxWords=18, MinWords=6, ShortWord=2, MaxFragments=1, FragmentDelimiter= … "
)
# Letters and digits in any language; everything else (quotes, &, |, !, :) is dropped,
# so user input can never break the tsquery syntax.
_WORD = re.compile(r"\w+", re.UNICODE)


@dataclass
class SearchHit:
    note: Note
    # A short piece of the note's text with matches wrapped in HIGHLIGHT_START/END;
    # None when the match was only in the title or tags (or a drawing).
    snippet: str | None


def build_tsquery(q: str) -> str | None:
    """User text → tsquery string: 'trip & plan:*'. None when there are no words."""
    words = [w.lower() for w in _WORD.findall(q.replace("_", " "))][:MAX_WORDS]
    if not words:
        return None
    # Every word must match; the last one may still be being typed.
    *full, last = words
    return " & ".join([*full, f"{last}:*"])


async def search_notes(
    session: AsyncSession,
    user_id: uuid.UUID,
    q: str,
    workspace: str | None = None,
    limit: int = 20,
) -> list[SearchHit]:
    """Best matches first (title > tags > text; newer first on ties)."""
    tsquery_text = build_tsquery(q)
    if tsquery_text is None:
        return []
    query = func.to_tsquery("english", literal(tsquery_text))

    rank = func.ts_rank(Note.search, query)
    stmt = (
        select(Note, rank.label("rank"))
        .where(
            Note.user_id == user_id,
            Note.deleted_at.is_(None),
            Note.search.op("@@")(query),
        )
        # Only what a result shows: never the content (a drawing scene can be large).
        .options(
            load_only(
                Note.id,
                Note.workspace,
                Note.kind,
                Note.title,
                Note.tags,
                Note.bookmarked,
                Note.created_at,
                Note.updated_at,
            )
        )
        .order_by(rank.desc(), Note.created_at.desc(), Note.id)
        .limit(max(1, min(limit, MAX_RESULTS)))
    )
    if workspace is not None:
        stmt = stmt.where(Note.workspace == workspace)
    rows = (await session.execute(stmt)).all()
    if not rows:
        return []

    # Snippets are built only for the few rows returned, not for every match.
    ids = [note.id for note, _ in rows]
    snippets = dict(
        (
            await session.execute(
                select(
                    Note.id,
                    func.ts_headline(
                        "english", Note.plain_text, query, _HEADLINE_OPTIONS
                    ),
                ).where(Note.id.in_(ids), Note.plain_text != "")
            )
        ).all()
    )
    return [SearchHit(note, _snippet(snippets.get(note.id))) for note, _ in rows]


def _snippet(headline: str | None) -> str | None:
    """Keep the snippet only if a word in the text actually matched."""
    if not headline or HIGHLIGHT_START not in headline:
        return None
    return " ".join(headline.split())

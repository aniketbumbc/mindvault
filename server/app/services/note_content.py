"""Read and change a text note's Tiptap JSON content.

Port of client/src/lib/note-content.ts: checklist items are numbered in document
order (depth-first), so an index means the same item on the client and server.
Keep the two files in sync.
"""

import copy
from dataclasses import dataclass
from typing import Any

Node = dict[str, Any]

_LIST_TYPES = {"taskList", "bulletList", "orderedList"}
_INLINE_TYPES = {"text", "hardBreak"}


def _children(node: Node) -> list[Node]:
    return node.get("content") or []


# --- Checklist (same rules as note-content.ts) --------------------------------


@dataclass
class ChecklistItem:
    index: int
    text: str
    checked: bool


def _item_text(node: Node) -> str:
    # Same as plainText() in note-content.ts: a hard break counts as a space.
    if node.get("type") == "text":
        return node.get("text") or ""
    if node.get("type") == "hardBreak":
        return " "
    return "".join(_item_text(child) for child in _children(node))


def find_checklist_items(doc: Node) -> list[ChecklistItem]:
    """Every checklist item in the note, in document order."""
    items: list[ChecklistItem] = []

    def walk(node: Node) -> None:
        if node.get("type") == "taskItem":
            # The item's own text, without any nested list under it.
            text = " ".join(
                _item_text(child)
                for child in _children(node)
                if child.get("type") not in _LIST_TYPES
            ).strip()
            checked = bool((node.get("attrs") or {}).get("checked"))
            items.append(ChecklistItem(index=len(items), text=text, checked=checked))
        for child in _children(node):
            walk(child)

    walk(doc)
    return items


def set_checklist_item(doc: Node, index: int, checked: bool) -> Node:
    """A copy of the content with checklist item `index` ticked or unticked.

    Raises IndexError if the note has no item with that index.
    """
    result = copy.deepcopy(doc)
    count = 0
    found = False

    def walk(node: Node) -> None:
        nonlocal count, found
        if node.get("type") == "taskItem":
            if count == index:
                node["attrs"] = {**(node.get("attrs") or {}), "checked": checked}
                found = True
            count += 1
        for child in _children(node):
            walk(child)

    walk(result)
    if not found:
        raise IndexError(index)
    return result


# --- Plain text (like Tiptap's editor.getText()) ------------------------------


def plain_text_from_doc(doc: Node) -> str:
    """The note's text without formatting: one line per block (paragraph,
    heading, list item, code block...), hard breaks as new lines, empty lines
    dropped. Used for search, previews and Ask.
    """
    lines: list[str] = []

    def inline_text(node: Node) -> str:
        if node.get("type") == "text":
            return node.get("text") or ""
        if node.get("type") == "hardBreak":
            return "\n"
        return ""

    def walk(node: Node) -> None:
        children = _children(node)
        if children and all(c.get("type") in _INLINE_TYPES for c in children):
            # A text block: its inline children make one line.
            block = "".join(inline_text(c) for c in children)
            lines.extend(s for line in block.split("\n") if (s := line.strip()))
            return
        for child in children:
            walk(child)

    walk(doc)
    return "\n".join(lines)

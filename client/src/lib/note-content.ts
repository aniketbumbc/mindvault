/**
 * Helpers for reading/changing a text note's Tiptap JSON content.
 * Checklist items are numbered in document order (depth-first), so the same
 * index always points at the same item for reading and toggling.
 */
import type { JSONContent } from "@tiptap/react";

export interface ChecklistItem {
  index: number;
  text: string;
  checked: boolean;
}

const LIST_TYPES = new Set(["taskList", "bulletList", "orderedList"]);

function plainText(node: JSONContent): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return " ";
  return (node.content ?? []).map(plainText).join("");
}

/** Every checklist item in the note, in document order. */
export function findChecklistItems(doc: JSONContent): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const walk = (node: JSONContent) => {
    if (node.type === "taskItem") {
      // The item's own text, without any nested list under it.
      const text = (node.content ?? [])
        .filter((child) => !LIST_TYPES.has(child.type ?? ""))
        .map(plainText)
        .join(" ")
        .trim();
      items.push({ index: items.length, text, checked: Boolean(node.attrs?.checked) });
    }
    node.content?.forEach(walk);
  };
  walk(doc);
  return items;
}

/** A copy of the note content with checklist item `index` ticked/unticked. */
export function setChecklistItem(doc: JSONContent, index: number, checked: boolean): JSONContent {
  const copy = structuredClone(doc);
  let i = 0;
  const walk = (node: JSONContent) => {
    if (node.type === "taskItem") {
      if (i === index) node.attrs = { ...node.attrs, checked };
      i++;
    }
    node.content?.forEach(walk);
  };
  walk(copy);
  return copy;
}

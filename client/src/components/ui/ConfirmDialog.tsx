"use client";

import type { ReactNode } from "react";
import { TrashIcon } from "@/components/icons";
import { MODAL_SOFT_CANCEL_BUTTON, MODAL_SOFT_DANGER_BUTTON, Modal } from "./Modal";

/** A "Are you sure?" popup for destructive actions (delete a list, a goal, an idea). */
export function ConfirmDialog({
  open,
  title = "Are you sure?",
  children,
  confirmLabel = "Yes, Delete",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title?: string;
  children?: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} Icon={TrashIcon} tone="danger" centered>
      {children && (
        <div className="mt-1 max-w-full text-sm leading-normal wrap-anywhere text-ink-2">{children}</div>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {/* The safe choice gets focus */}
        <button type="button" autoFocus onClick={onCancel} className={MODAL_SOFT_CANCEL_BUTTON}>
          No, Cancel
        </button>
        <button type="button" onClick={onConfirm} className={MODAL_SOFT_DANGER_BUTTON}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

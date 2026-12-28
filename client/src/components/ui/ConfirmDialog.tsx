"use client";

import type { ReactNode } from "react";
import { TrashIcon } from "@/components/icons";
import { MODAL_CANCEL_BUTTON, MODAL_DANGER_BUTTON, Modal, ModalActions } from "./Modal";

/** A "Are you sure?" popup for destructive actions (delete a list, a goal, an idea). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} Icon={TrashIcon} tone="danger">
      {children && <div className="mt-1.5 text-sm leading-relaxed text-ink-2">{children}</div>}
      <ModalActions>
        {/* The safe choice gets focus */}
        <button type="button" autoFocus onClick={onCancel} className={MODAL_CANCEL_BUTTON}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className={MODAL_DANGER_BUTTON}>
          <TrashIcon size={15} />
          {confirmLabel}
        </button>
      </ModalActions>
    </Modal>
  );
}

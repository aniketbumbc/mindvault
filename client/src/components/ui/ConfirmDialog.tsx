"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { TrashIcon, XIcon } from "@/components/icons";

/**
 * A "Are you sure?" popup for destructive actions (delete a list, …).
 * Uses the native <dialog>: focus stays inside, Esc closes it, the page behind is inert.
 * Clicking the dimmed backdrop also cancels.
 */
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
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel} // Esc, or close() after a choice (onCancel is then a no-op for the parent)
      onClick={(e) => e.target === e.currentTarget && onCancel()} // click on the backdrop
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[22px] border border-line bg-card p-0 text-ink shadow-raised backdrop:bg-[#11153a]/45 backdrop:backdrop-blur-[2px] open:animate-[confirm-in_160ms_ease-out]"
    >
      <div className="relative p-5 md:p-6">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-3 hover:bg-panel hover:text-ink"
        >
          <XIcon size={16} />
        </button>

        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-star/10 text-star">
          <TrashIcon size={21} />
        </span>
        <h2 id="confirm-dialog-title" className="mt-4 pr-8 text-lg font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {children && <div className="mt-1.5 text-sm leading-relaxed text-ink-2">{children}</div>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus // the safe choice gets focus
            onClick={onCancel}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] border border-line-2 bg-card px-4 text-sm font-medium text-ink hover:bg-panel"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-star bg-star px-4 text-sm font-medium text-white hover:brightness-110"
          >
            <TrashIcon size={15} />
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

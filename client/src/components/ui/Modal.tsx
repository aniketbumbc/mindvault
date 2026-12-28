"use client";

import { useEffect, useId, useRef, type ComponentType, type ReactNode } from "react";
import { XIcon } from "@/components/icons";

/** Button styles shared by the popups' action rows. */
export const MODAL_CANCEL_BUTTON =
  "inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] border border-line-2 bg-card px-4 text-sm font-medium text-ink hover:bg-panel";
export const MODAL_PRIMARY_BUTTON =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-accent-strong bg-accent-strong px-4 text-sm font-medium text-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";
export const MODAL_DANGER_BUTTON =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-star bg-star px-4 text-sm font-medium text-white hover:brightness-110";

const ICON_TONE = { accent: "bg-accent/12 text-accent", danger: "bg-star/10 text-star" } as const;

/**
 * The popup frame used by ConfirmDialog and RenameDialog: a card over a dimmed backdrop.
 * Uses the native <dialog>: focus stays inside, Esc closes it, the page behind is inert.
 * Clicking the backdrop or ✕ also closes it.
 */
export function Modal({
  open,
  onClose,
  title,
  Icon,
  tone = "accent",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  Icon: ComponentType<{ size?: number }>;
  tone?: keyof typeof ICON_TONE;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId(); // unique: a page can have one popup per row

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose} // Esc, or close() after a choice (the parent has already closed it then)
      onClick={(e) => e.target === e.currentTarget && onClose()} // click on the backdrop
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[22px] border border-line bg-card p-0 text-ink shadow-raised backdrop:bg-[#11153a]/45 backdrop:backdrop-blur-[2px] open:animate-[confirm-in_160ms_ease-out]"
    >
      <div className="relative p-5 md:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-3 hover:bg-panel hover:text-ink"
        >
          <XIcon size={16} />
        </button>

        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${ICON_TONE[tone]}`}>
          <Icon size={21} />
        </span>
        <h2 id={titleId} className="mt-4 pr-8 text-lg font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

/** Cancel / main action row at the bottom of a popup (stacked on phones, main action on top). */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{children}</div>;
}

"use client";

import { useState, type FormEvent } from "react";
import { PencilIcon } from "@/components/icons";
import { MODAL_CANCEL_BUTTON, MODAL_PRIMARY_BUTTON, Modal, ModalActions } from "./Modal";

/** A popup with one name field and Save (rename a list, …). */
export function RenameDialog({
  open,
  title,
  label = "Name",
  initialValue,
  maxLength,
  onSave,
  onCancel,
}: {
  open: boolean;
  title: string;
  label?: string;
  initialValue: string;
  maxLength?: number;
  /** Called with the trimmed new name, only when it is not empty and has changed. */
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} Icon={PencilIcon}>
      {/* Mounted only while open, so the field starts from the current name every time. */}
      {open && (
        <RenameForm label={label} initialValue={initialValue} maxLength={maxLength} onSave={onSave} onCancel={onCancel} />
      )}
    </Modal>
  );
}

function RenameForm({
  label,
  initialValue,
  maxLength,
  onSave,
  onCancel,
}: {
  label: string;
  initialValue: string;
  maxLength?: number;
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const trimmed = value.trim();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!trimmed) return;
    if (trimmed === initialValue) onCancel();
    else onSave(trimmed);
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-ink-2">{label}</span>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={(e) => e.target.select()}
          maxLength={maxLength}
          className="h-11 rounded-[12px] border border-line-2 bg-card px-3.5 text-base text-ink outline-none focus:border-accent md:text-sm"
        />
      </label>
      {maxLength && (
        <p className="mt-1.5 text-right text-[11px] text-ink-3">
          {value.length}/{maxLength}
        </p>
      )}
      <ModalActions>
        <button type="button" onClick={onCancel} className={MODAL_CANCEL_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={!trimmed} className={MODAL_PRIMARY_BUTTON}>
          Save
        </button>
      </ModalActions>
    </form>
  );
}

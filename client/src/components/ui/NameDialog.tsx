"use client";

import { useState, type ComponentType, type FormEvent } from "react";
import { PencilIcon } from "@/components/icons";
import { MODAL_CANCEL_BUTTON, MODAL_PRIMARY_BUTTON, Modal, ModalActions } from "./Modal";

/** A popup with one name field: create something new, or rename it. */
export function NameDialog({
  open,
  title,
  label = "Name",
  initialValue = "",
  placeholder,
  submitLabel = "Save",
  Icon = PencilIcon,
  maxLength,
  onSave,
  onCancel,
}: {
  open: boolean;
  title: string;
  label?: string;
  initialValue?: string;
  placeholder?: string;
  submitLabel?: string;
  Icon?: ComponentType<{ size?: number }>;
  maxLength?: number;
  /** Called with the trimmed new name, only when it is not empty and has changed. */
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} Icon={Icon}>
      {/* Mounted only while open, so the field starts from the current name every time. */}
      {open && (
        <NameForm
          label={label}
          initialValue={initialValue}
          placeholder={placeholder}
          submitLabel={submitLabel}
          maxLength={maxLength}
          onSave={onSave}
          onCancel={onCancel}
        />
      )}
    </Modal>
  );
}

function NameForm({
  label,
  initialValue,
  placeholder,
  submitLabel,
  maxLength,
  onSave,
  onCancel,
}: {
  label: string;
  initialValue: string;
  placeholder?: string;
  submitLabel: string;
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
          placeholder={placeholder}
          maxLength={maxLength}
          className="h-11 rounded-[12px] border border-line-2 bg-card px-3.5 text-base text-ink outline-none placeholder:text-ink-3 focus:border-accent md:text-sm"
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
          {submitLabel}
        </button>
      </ModalActions>
    </form>
  );
}

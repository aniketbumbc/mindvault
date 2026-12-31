"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon, InfoIcon } from "@/components/icons";

interface AuthFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
  /** Shown at the right end of the label row (e.g. "Forgot password?"). */
  labelAside?: ReactNode;
}

/**
 * Labelled input for the login and sign-up forms, with an error or hint below.
 * Password fields get an eye button to show or hide what was typed.
 */
export function AuthField({ label, error, hint, labelAside, id, type, ...props }: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id ?? props.name;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-[12px] font-medium text-ink-2">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={`h-11 w-full rounded-[10px] border bg-card px-3.5 text-base text-ink outline-none placeholder:text-ink-3 focus:border-accent md:text-sm ${
            isPassword ? "pr-11" : ""
          } ${error ? "border-star" : "border-line-2"}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            aria-controls={inputId}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-[10px] text-ink-3 hover:text-ink"
          >
            {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        )}
      </div>
      {note && (
        <p id={noteId} className={`text-[12px] ${error ? "text-star" : "text-ink-3"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

/** A message above the form: an error from the server, or a notice (dark purple, with an info icon). */
export function AuthMessage({ kind, children }: { kind: "error" | "notice"; children: ReactNode }) {
  if (kind === "error") {
    return (
      <p role="alert" className="rounded-[10px] bg-star/10 px-3.5 py-2.5 text-[12px] text-star">
        {children}
      </p>
    );
  }
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-[14px] border border-[#7b5cff]/20 bg-[#7b5cff]/[0.07] px-4 py-3.5 text-sm leading-relaxed text-[#2e1f6b]"
    >
      <InfoIcon size={18} className="mt-[3px] flex-none text-[#5b3fd6]" />
      <p className="min-w-0">{children}</p>
    </div>
  );
}

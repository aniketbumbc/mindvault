"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";

interface AuthFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Labelled input for the login and sign-up forms, with an error or hint below.
 * Password fields get an eye button to show or hide what was typed.
 */
export function AuthField({ label, error, hint, id, type, ...props }: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id ?? props.name;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-[13px] font-medium text-ink-2">
        {label}
      </label>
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
        <p id={noteId} className={`text-[13px] ${error ? "text-star" : "text-ink-3"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

/** A message above the form: an error from the server, or a notice. */
export function AuthMessage({ kind, children }: { kind: "error" | "notice"; children: ReactNode }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-[10px] px-3.5 py-2.5 text-[13px] ${
        kind === "error" ? "bg-star/10 text-star" : "bg-accent/10 text-accent-strong"
      }`}
    >
      {children}
    </p>
  );
}

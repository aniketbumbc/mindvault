import type { ComponentProps, ReactNode } from "react";

interface AuthFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

/** Labelled input for the login and sign-up forms, with an error or hint below. */
export function AuthField({ label, error, hint, id, ...props }: AuthFieldProps) {
  const inputId = id ?? props.name;
  const noteId = `${inputId}-note`;
  const note = error ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-[13px] font-medium text-ink-2">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className={`h-11 rounded-[10px] border bg-card px-3.5 text-base text-ink outline-none placeholder:text-ink-3 focus:border-accent md:text-sm ${
          error ? "border-star" : "border-line-2"
        }`}
        {...props}
      />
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

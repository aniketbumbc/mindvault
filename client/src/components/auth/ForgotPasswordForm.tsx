"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { RESET_LINK_MINUTES, requestPasswordReset } from "@/lib/auth";
import { validateForgotPassword, type FieldErrors } from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

const SUBMIT_CLASS =
  "brand-gradient mt-1 h-11 w-full justify-center border-transparent shadow-[0_10px_24px_-10px_rgba(75,63,216,0.7)] hover:brightness-110 disabled:cursor-default disabled:opacity-70";

/**
 * Ask for a password reset link. Afterwards it always says "check your email":
 * the server answers the same way whether or not the account exists.
 */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"email">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const found = validateForgotPassword({ email });
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">Check your email</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-3">
            If an account exists for <strong className="font-medium break-all text-ink">{sentTo}</strong>, we&apos;ve
            sent a link to reset your password. It expires in {RESET_LINK_MINUTES} minutes.
          </p>
        </div>
        <AuthMessage kind="notice">
          Didn&apos;t receive it? Check your spam or junk folder. If it hasn&apos;t arrived within a few minutes,
          request a new link.
        </AuthMessage>
        <Button onClick={() => setSentTo(null)} className="h-11 w-full justify-center">
          Use a different email
        </Button>
        <p className="text-center text-sm text-ink-3">
          <Link href="/login" className="font-medium text-accent hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">Forgot password?</h1>
        <p className="mt-1 text-sm text-ink-3">Enter your email and we&apos;ll send you a link to choose a new one.</p>
      </div>

      {formError && <AuthMessage kind="error">{formError}</AuthMessage>}

      <AuthField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        autoFocus
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />

      <Button type="submit" variant="primary" disabled={submitting} className={SUBMIT_CLASS}>
        {submitting ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-sm text-ink-3">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}

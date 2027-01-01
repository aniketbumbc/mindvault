"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FullPageLoader } from "@/components/layout/AppLoader";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { validateLogin, type FieldErrors } from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

interface LoginFormProps {
  /** Came here right after creating an account. */
  registered?: boolean;
  /** Came here right after resetting the password. */
  passwordReset?: boolean;
  /** Same-site path to return to after logging in (checked by the page). */
  next?: string;
  /** In the landing popup: "Create an account" switches the popup to sign-up instead of opening /signup. */
  onSignup?: () => void;
}

export function LoginForm({ registered = false, passwordReset = false, next, onSignup }: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const found = validateLogin({ email, password });
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      // replace: Back should not return to the login page.
      router.replace(next ?? "/");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Stays up until Home replaces this page */}
      {submitting && <FullPageLoader label="Logging in…" />}
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">Welcome Back</h1>
        <p className="mt-1 text-sm text-ink-3">Log in to continue to your universe.</p>
      </div>

      {registered && !formError && (
        <AuthMessage kind="notice">Account created. Log in to continue.</AuthMessage>
      )}
      {passwordReset && !formError && (
        <AuthMessage kind="notice">Password changed. Log in with your new password.</AuthMessage>
      )}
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
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        labelAside={
          <Link href="/forgot-password" className="text-[12px] font-medium text-accent hover:underline">
            Forgot password?
          </Link>
        }
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <Button
        type="submit"
        variant="primary"
        disabled={submitting}
        className="brand-gradient mt-1 h-11 w-full justify-center border-transparent shadow-[0_10px_24px_-10px_rgba(75,63,216,0.7)] hover:brightness-110 disabled:cursor-default disabled:opacity-70"
      >
        {submitting ? "Logging in…" : "Log in"}
      </Button>

      <p className="text-center text-sm text-ink-3">
        New here?{" "}
        {onSignup ? (
          <button type="button" onClick={onSignup} className="cursor-pointer font-medium text-accent hover:underline">
            Create an account
          </button>
        ) : (
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        )}
      </p>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { validateLogin, type FieldErrors } from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

interface LoginFormProps {
  /** Came here right after creating an account. */
  registered?: boolean;
  /** Same-site path to return to after logging in (checked by the page). */
  next?: string;
}

export function LoginForm({ registered = false, next }: LoginFormProps) {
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
      <div>
        <h1 className="font-serif text-[23px] text-ink">Log in</h1>
        <p className="mt-1 text-sm text-ink-3">Welcome back to your notes.</p>
      </div>

      {registered && !formError && (
        <AuthMessage kind="notice">Account created. Log in to continue.</AuthMessage>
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
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      <Button
        type="submit"
        variant="primary"
        disabled={submitting}
        className="mt-1 w-full justify-center disabled:cursor-default disabled:opacity-70"
      >
        {submitting ? "Logging in…" : "Log in"}
      </Button>

      <p className="text-center text-sm text-ink-3">
        New here?{" "}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

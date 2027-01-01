"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FullPageLoader } from "@/components/layout/AppLoader";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  validateSignup,
  type FieldErrors,
} from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

interface SignupFormProps {
  /** In the landing popup: "Log in" switches the popup to login instead of opening /login. */
  onLogin?: () => void;
  /** In the landing popup: called after the account is created (instead of going to /login). */
  onRegistered?: () => void;
}

export function SignupForm({ onLogin, onRegistered }: SignupFormProps = {}) {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"name" | "email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const found = validateSignup({ name, email, password });
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      if (onRegistered) {
        onRegistered();
        return;
      }
      // replace: Back should not return to the filled-in form.
      router.replace("/login?registered=1");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setErrors({ email: err.message }); // "An account with this email already exists"
      } else {
        setFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      }
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Stays up until the login page replaces this one (the popup switches to login instead) */}
      {submitting && !onRegistered && <FullPageLoader label="Creating your account…" />}
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-ink-3">One intelligent space for your thoughts, knowledge and goals.</p>
      </div>

      {formError && <AuthMessage kind="error">{formError}</AuthMessage>}

      <AuthField
        label="Name"
        name="name"
        autoComplete="name"
        autoFocus
        maxLength={NAME_MAX}
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />
      <AuthField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        maxLength={PASSWORD_MAX}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        hint={`${PASSWORD_MIN}–${PASSWORD_MAX} characters`}
      />

      <Button
        type="submit"
        variant="primary"
        disabled={submitting}
        className="brand-gradient mt-1 h-11 w-full justify-center border-transparent shadow-[0_10px_24px_-10px_rgba(75,63,216,0.7)] hover:brightness-110 disabled:cursor-default disabled:opacity-70"
      >
        {submitting ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-ink-3">
        Already have an account?{" "}
        {onLogin ? (
          <button type="button" onClick={onLogin} className="cursor-pointer font-medium text-accent hover:underline">
            Log in
          </button>
        ) : (
          <Link href="/login" className="font-medium text-accent hover:underline">
            Log in
          </Link>
        )}
      </p>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { validateLogin, type FieldErrors } from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

interface LoginFormProps {
  /** Came here right after creating an account. */
  registered?: boolean;
  /** Page to return to after logging in (used once the API is connected). */
  next?: string;
}

export function LoginForm({ registered = false }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Step 3.6: call login() from the auth context, then go to `next` (or Home).
    setFormError("Logging in is not connected to the server yet.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <h1 className="font-serif text-[26px] text-ink">Log in</h1>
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

      <Button type="submit" variant="primary" className="mt-1 w-full justify-center">
        Log in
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

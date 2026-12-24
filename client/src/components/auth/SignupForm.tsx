"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  validateSignup,
  type FieldErrors,
} from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"name" | "email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validateSignup({ name, email, password });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Step 3.7: call register() from the auth context, then go to /login?registered=1.
    setFormError("Creating an account is not connected to the server yet.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <h1 className="font-serif text-[26px] text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-ink-3">One place for your work and personal notes.</p>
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

      <Button type="submit" variant="primary" className="mt-1 w-full justify-center">
        Create account
      </Button>

      <p className="text-center text-sm text-ink-3">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

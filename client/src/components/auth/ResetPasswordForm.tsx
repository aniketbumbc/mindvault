"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, use, useEffect, useState, type FormEvent } from "react";
import { browser } from "react-dom";
import { FullPageLoader } from "@/components/layout/AppLoader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ApiError } from "@/lib/api";
import { resetPassword } from "@/lib/auth";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  validateResetPassword,
  type FieldErrors,
} from "@/lib/auth-validation";
import { AuthField, AuthMessage } from "./AuthField";

const SUBMIT_CLASS =
  "brand-gradient mt-1 h-11 w-full justify-center border-transparent shadow-[0_10px_24px_-10px_rgba(75,63,216,0.7)] hover:brightness-110 disabled:cursor-default disabled:opacity-70";

/**
 * /reset-password#token=…: the link from the reset email. The token is after "#", which
 * browsers never send to a server, so it is read here in the browser.
 */
export function ResetPasswordForm() {
  return (
    <Suspense fallback={<p className="py-6 text-center text-sm text-ink-3">Checking your link…</p>}>
      <BrowserResetPasswordForm />
    </Suspense>
  );
}

function BrowserResetPasswordForm() {
  use(browser("The reset token is in the URL's # part, which only the browser can read."));
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "");

  // Take the token out of the address bar and history once it has been read.
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return token ? <NewPasswordForm token={token} /> : <LinkProblem />;
}

function NewPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"password" | "confirm">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const found = validateResetPassword({ password, confirm });
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword(token, password);
      // replace: Back should not return to a used link.
      router.replace("/login?reset=1");
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) setLinkInvalid(true);
      else setFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  if (linkInvalid) return <LinkProblem expired />;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {submitting && <FullPageLoader label="Saving your new password…" />}
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">Choose a new password</h1>
        <p className="mt-1 text-sm text-ink-3">You&apos;ll be logged out on all devices, then log in with it.</p>
      </div>

      {formError && <AuthMessage kind="error">{formError}</AuthMessage>}

      <AuthField
        label="New password"
        name="new-password"
        type="password"
        autoComplete="new-password"
        autoFocus
        maxLength={PASSWORD_MAX}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        hint={`${PASSWORD_MIN}–${PASSWORD_MAX} characters`}
      />
      <AuthField
        label="Confirm new password"
        name="confirm-password"
        type="password"
        autoComplete="new-password"
        maxLength={PASSWORD_MAX}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={errors.confirm}
      />

      <Button type="submit" variant="primary" disabled={submitting} className={SUBMIT_CLASS}>
        {submitting ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

/** No token in the link, or the server refused it (used, replaced or expired). */
function LinkProblem({ expired = false }: { expired?: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">
          {expired ? "This link has expired" : "This link isn't complete"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-3">
          {expired
            ? "Reset links work once and only for a short time. Ask for a new one and use the newest email."
            : "Open the link from your reset email again, or ask for a new one."}
        </p>
      </div>
      <ButtonLink href="/forgot-password" variant="primary" className={SUBMIT_CLASS}>
        Send a new link
      </ButtonLink>
      <p className="text-center text-sm text-ink-3">
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in · Manova" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/**
 * /login?registered=1 shows "Account created"; ?reset=1 shows "Password changed";
 * ?next=/timeline returns there after login.
 * The query is read inside <Suspense> (not awaited here), so the page itself can be
 * prerendered; the plain form is shown until the query is known.
 */
export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<LoginForm />}>
      <LoginFormWithQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginFormWithQuery({ searchParams }: { searchParams: SearchParams }) {
  const { registered, reset, next } = await searchParams;
  // Only same-site paths ("/timeline"), never "//other-site.com" or "https://…".
  const safeNext =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return <LoginForm registered={registered === "1"} passwordReset={reset === "1"} next={safeNext} />;
}

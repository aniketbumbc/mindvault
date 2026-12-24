import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in · Second Brain" };

/** /login?registered=1 shows "Account created"; ?next=/timeline returns there after login. */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { registered, next } = await searchParams;
  // Only same-site paths ("/timeline"), never "//other-site.com" or "https://…".
  const safeNext =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return <LoginForm registered={registered === "1"} next={safeNext} />;
}

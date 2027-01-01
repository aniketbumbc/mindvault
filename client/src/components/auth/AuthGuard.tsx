"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AppLoader } from "@/components/layout/AppLoader";
import { useAuth } from "@/lib/auth-context";

/**
 * Shows its children only to a signed-in user.
 * - While the session is being restored: a small splash (no sample data flashes).
 * - Logged out (never, or the session ended): the home page goes to the landing page (/welcome);
 *   any other page to /login?next=<this page>.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status !== "logged-out") return;
    const here = window.location.pathname + window.location.search;
    const target = here === "/" ? "/welcome" : `/login?next=${encodeURIComponent(here)}`;
    router.replace(target);
  }, [status, router]);

  if (status !== "logged-in") {
    return (
      <div className="flex min-h-screen items-center justify-center" aria-busy="true">
        <AppLoader />
      </div>
    );
  }

  return children;
}

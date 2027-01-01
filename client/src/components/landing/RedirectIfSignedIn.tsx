"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

/** Signed-in visitors skip the landing page and go straight to the app. */
export function RedirectIfSignedIn() {
  const router = useRouter();
  const { status } = useAuth();
  useEffect(() => {
    if (status === "logged-in") router.replace("/");
  }, [status, router]);
  return null;
}

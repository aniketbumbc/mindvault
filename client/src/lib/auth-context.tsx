"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { onSessionExpired } from "./api";
import * as authApi from "./auth";
import type { AuthUser } from "./auth";

export type AuthStatus = "loading" | "logged-in" | "logged-out";

interface AuthContextValue {
  status: AuthStatus;
  /** Set when status is "logged-in". */
  user: AuthUser | null;
  /** True after the user chose "Log out" (false when the session just expired). */
  choseLogout: boolean;
  /** Throws ApiError (e.g. 401 wrong email or password). */
  login: (input: { email: string; password: string }) => Promise<void>;
  /** Creates the account only; the user logs in next. Throws ApiError (e.g. 409). */
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Who is signed in. On start it restores the session from the refresh cookie;
 * if any later refresh fails (expired, revoked, logged out elsewhere), the
 * status becomes "logged-out".
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [choseLogout, setChoseLogout] = useState(false);

  useEffect(() => {
    let active = true;
    authApi.restoreSession().then((restored) => {
      if (!active) return;
      setUser(restored);
      setStatus(restored ? "logged-in" : "logged-out");
    });
    const unsubscribe = onSessionExpired(() => {
      setUser(null);
      setStatus("logged-out");
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (input: { email: string; password: string }) => {
    const signedIn = await authApi.login(input);
    setUser(signedIn);
    setChoseLogout(false);
    setStatus("logged-in");
  }, []);

  const register = useCallback(async (input: { name: string; email: string; password: string }) => {
    await authApi.register(input);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setChoseLogout(true);
    setUser(null);
    setStatus("logged-out");
  }, []);

  const value = useMemo(
    () => ({ status, user, choseLogout, login, register, logout }),
    [status, user, choseLogout, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

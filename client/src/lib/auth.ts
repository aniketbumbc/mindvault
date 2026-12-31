/**
 * Auth calls to the API. The auth context (auth-context.tsx) builds on these;
 * components should use the context, not call these directly.
 */
import { apiFetch, refreshAccessToken, setAccessToken } from "./api";
import type { User } from "./types";

/** The signed-in user. Extends User, so it works with the sidebar components. */
export interface AuthUser extends User {
  id: string;
  email: string;
  createdAt: string; // ISO
}

/* ---------- API shapes (snake_case, as the server sends them) ---------- */

interface UserOut {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

interface TokenOut {
  access_token: string;
  token_type: string;
}

function toAuthUser(u: UserOut): AuthUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    initial: u.name.trim().charAt(0).toUpperCase() || "?",
    createdAt: u.created_at,
  };
}

/* ---------- Calls ---------- */

/** Create an account. Does not log in (the user logs in next). */
export async function register(input: { name: string; email: string; password: string }): Promise<AuthUser> {
  const user = await apiFetch<UserOut>("/auth/register", {
    method: "POST",
    body: input,
    auth: false,
  });
  return toAuthUser(user);
}

/** Log in: keeps the access token in memory; the server sets the refresh cookie. */
export async function login(input: { email: string; password: string }): Promise<AuthUser> {
  const { access_token } = await apiFetch<TokenOut>("/auth/login", {
    method: "POST",
    body: input,
    auth: false, // a 401 here means wrong details, not an expired token
  });
  setAccessToken(access_token);
  return getMe();
}

/** The current user (needs a valid access token). */
export async function getMe(): Promise<AuthUser> {
  return toAuthUser(await apiFetch<UserOut>("/me"));
}

/**
 * On page load: use the refresh cookie to get an access token, then the user.
 * Returns null when there is no valid session (never logged in, expired, logged out).
 */
export async function restoreSession(): Promise<AuthUser | null> {
  if (!(await refreshAccessToken())) return null;
  try {
    return await getMe();
  } catch {
    setAccessToken(null);
    return null;
  }
}

/** Log out: revoke the refresh token on the server, then forget the access token. */
export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST", auth: false });
  } catch {
    // Offline or server error: still log out locally.
  } finally {
    setAccessToken(null);
  }
}

/** How long a reset link works. Keep in step with PASSWORD_RESET_EXPIRE_MINUTES on the server. */
export const RESET_LINK_MINUTES = 10;

/**
 * Forgot password: ask for a reset link by email. The server answers the same way
 * whether or not the account exists, so this always "succeeds".
 */
export async function requestPasswordReset(email: string): Promise<void> {
  await apiFetch("/auth/forgot-password", { method: "POST", body: { email }, auth: false });
}

/** Set a new password with the token from the reset link. 400 = invalid, used or expired link. */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await apiFetch("/auth/reset-password", {
    method: "POST",
    body: { token, new_password: newPassword },
    auth: false,
  });
}

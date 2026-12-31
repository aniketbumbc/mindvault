/**
 * The one place the client talks to the FastAPI server.
 *
 * - The access token lives in memory only (never localStorage).
 * - The refresh token is an httpOnly cookie the browser sends to /auth/* by itself.
 * - On a 401, the client refreshes once and retries the request once.
 * - Only one refresh runs at a time, in this tab and across tabs: the server
 *   treats a refresh token used twice as stolen and logs out everywhere.
 */

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/* ---------- Errors ---------- */

export class ApiError extends Error {
  readonly status: number;
  /** The parsed response body, if any (e.g. the current note on a 409). */
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/** A readable message from FastAPI's `detail` (a string, or a list of validation errors). */
function messageFrom(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") return detail[0].msg;
  if (status === 0) return "Can't reach the server. Check your connection.";
  return `Something went wrong (${status}).`;
}

/* ---------- Access token (memory only) ---------- */

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/* ---------- Session expired ---------- */

type Listener = () => void;
const sessionExpiredListeners = new Set<Listener>();

/** Called when a refresh fails (logged out elsewhere, expired, revoked). Returns unsubscribe. */
export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

/* ---------- Refresh (one at a time) ---------- */

let refreshing: Promise<boolean> | null = null;

async function requestNewAccessToken(): Promise<boolean> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" });
  } catch {
    return false; // offline: keep the session, the request just fails
  }
  if (!res.ok) {
    setAccessToken(null);
    sessionExpiredListeners.forEach((listener) => listener());
    return false;
  }
  const data = (await res.json()) as { access_token: string };
  setAccessToken(data.access_token);
  return true;
}

/**
 * Get a new access token using the refresh cookie. Returns true on success.
 * Concurrent callers in this tab share one request; other tabs wait their turn
 * (Web Locks), so each refresh sends the cookie the previous one set.
 */
export function refreshAccessToken(): Promise<boolean> {
  refreshing ??= withRefreshLock().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function withRefreshLock(): Promise<boolean> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks) return requestNewAccessToken();
  // Resolves with the callback's result once this tab holds the lock.
  return locks.request("mindvault-auth-refresh", () => requestNewAccessToken());
}

/* ---------- Requests ---------- */

type QueryValue = string | number | boolean | null | undefined;

export interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Sent as JSON. */
  body?: unknown;
  /** Repeated keys: pass an array, e.g. { workspace: ["work", "personal"] }. */
  query?: Record<string, QueryValue | QueryValue[]>;
  /** Add the access token and refresh on 401 (default true). */
  auth?: boolean;
  /** Cancel the request (e.g. an older search while the user keeps typing). Rejects with an AbortError. */
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: ApiOptions["query"]): string {
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    for (const v of Array.isArray(value) ? value : [value]) {
      if (v !== undefined && v !== null) url.searchParams.append(key, String(v));
    }
  }
  return url.toString();
}

async function send(path: string, options: ApiOptions): Promise<Response> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth !== false && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      credentials: "include", // the refresh cookie (the browser only sends it to /auth/*)
      signal: options.signal,
    });
  } catch (err) {
    // A cancelled request is not a network problem: let the caller ignore it.
    if (options.signal?.aborted) throw err;
    throw new ApiError(0, messageFrom(null, 0));
  }
}

/**
 * Call the API and return the parsed JSON (undefined for 204).
 * Throws ApiError for any non-2xx response.
 */
export async function apiFetch<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  let res = await send(path, options);

  if (res.status === 401 && options.auth !== false) {
    if (await refreshAccessToken()) res = await send(path, options);
  }

  if (res.status === 204) return undefined as T;

  const body = parseBody(await res.text());
  if (!res.ok) throw new ApiError(res.status, messageFrom(body, res.status), body);
  return body as T;
}

function parseBody(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text; // e.g. a plain-text 502 from a proxy
  }
}

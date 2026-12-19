/**
 * Single API client for Simaxa.
 *
 * - Access token lives in memory only (never localStorage — XSS cannot read
 *   it after a reload; we silently re-issue it from the httpOnly cookie).
 * - On a 401 we attempt one refresh, then retry the original request.
 * - Refresh failure broadcasts `simaxa:unauthorized` so the auth context can
 *   return the user to the login screen.
 */

let accessToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  issues?: { path: string; message: string }[];
  constructor(status: number, message: string, code?: string, issues?: { path: string; message: string }[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

async function tryRefresh(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return false;
        const data = await res.json();
        accessToken = data.accessToken;
        return true;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

/** Called once on app boot to restore a session from the refresh cookie. */
export async function bootstrapSession(): Promise<boolean> {
  const ok = await tryRefresh();
  if (!ok) accessToken = null;
  return ok;
}

type Opts = {
  method?: string;
  body?: unknown;
  formData?: FormData;
  query?: Record<string, string | number | undefined>;
  retry?: boolean;
};

async function request<T>(path: string, opts: Opts = {}): Promise<T> {
  const url = new URL(path, window.location.origin);
  if (opts.query) {
    for (const [k, v] of Object.entries(opts.query)) {
      if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method: opts.method || "GET",
      headers,
      credentials: "include",
      body: opts.formData ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
    });
  } catch {
    throw new ApiError(0, "Network error — check your connection", "NETWORK");
  }

  if (res.status === 401 && opts.retry !== false) {
    const refreshed = await tryRefresh();
    if (refreshed) return request<T>(path, { ...opts, retry: false });
    accessToken = null;
    window.dispatchEvent(new CustomEvent("simaxa:unauthorized"));
    throw new ApiError(401, "Your session expired — please sign in again", "UNAUTHORIZED");
  }

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, data?.code, data?.issues);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, query?: Opts["query"]) => request<T>(path, { query }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body: body ?? {} }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body: body ?? {} }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, formData: FormData) => request<T>(path, { method: "POST", formData }),
};

let refreshRequest: Promise<boolean> | null = null;
let restoreRequest: Promise<boolean> | null = null;

async function refreshCookies(): Promise<boolean> {
  if (!refreshRequest) {
    refreshRequest = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    }).then((response) => response.ok).catch(() => false).finally(() => {
      refreshRequest = null;
    });
  }
  return refreshRequest;
}

export function restoreCookieSession(): Promise<boolean> {
  if (!restoreRequest) {
    restoreRequest = (async () => {
      const refreshed = await refreshCookies();
      if (!refreshed) return false;
      const response = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
      return response.ok;
    })().catch(() => false).finally(() => { restoreRequest = null; });
  }
  return restoreRequest;
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const request = () => fetch(input, { ...init, credentials: "include" });
  let response = await request();
  const url = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
  if (response.status !== 401 || url.includes("/api/auth/refresh") || url.includes("/api/auth/login") || url.includes("/api/auth/logout")) return response;
  if (await refreshCookies()) response = await request();
  if (response.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("auth-session-expired"));
  return response;
}

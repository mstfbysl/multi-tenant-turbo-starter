const TOKEN_COOKIE = "mts_token";
const TENANT_COOKIE = "mts_tenant";
const LAST_TENANT_KEY = "mts_last_tenant";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${MAX_AGE_SECONDS}; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function getStoredToken(): string | null {
  return getCookie(TOKEN_COOKIE);
}

export function getStoredTenantSlug(): string | null {
  return getCookie(TENANT_COOKIE);
}

export function getLastTenantSlug(): string | null {
  try {
    return localStorage.getItem(LAST_TENANT_KEY);
  } catch {
    return null;
  }
}

export function setAuthSession(accessToken: string, tenantSlug: string) {
  setCookie(TOKEN_COOKIE, accessToken);
  setCookie(TENANT_COOKIE, tenantSlug);
  try {
    localStorage.setItem(LAST_TENANT_KEY, tenantSlug);
  } catch {
    // ignore
  }
}

export function clearAuthSession() {
  deleteCookie(TOKEN_COOKIE);
  deleteCookie(TENANT_COOKIE);
}

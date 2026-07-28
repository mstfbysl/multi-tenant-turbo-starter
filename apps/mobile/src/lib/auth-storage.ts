import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "mts_token";
const TENANT_KEY = "mts_tenant_slug";

let memoryToken: string | null = null;
let memoryTenant: string | null = null;

export function getStoredToken(): string | null {
  return memoryToken;
}

export function getStoredTenantSlug(): string | null {
  return memoryTenant;
}

export function cacheSession(token: string | null, tenantSlug: string | null) {
  memoryToken = token;
  memoryTenant = tenantSlug;
}

export async function hydrateAuthSession(): Promise<{
  token: string | null;
  tenantSlug: string | null;
}> {
  try {
    const [token, tenantSlug] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEY),
      SecureStore.getItemAsync(TENANT_KEY),
    ]);
    cacheSession(token, tenantSlug);
    return { token, tenantSlug };
  } catch {
    cacheSession(null, null);
    return { token: null, tenantSlug: null };
  }
}

export async function setAuthSession(token: string, tenantSlug: string): Promise<void> {
  cacheSession(token, tenantSlug);
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(TENANT_KEY, tenantSlug);
}

export async function clearAuthSession(): Promise<void> {
  cacheSession(null, null);
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(TENANT_KEY);
}

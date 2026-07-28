import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { resolveBranding, type AuthUser, type BrandingTokens } from "@mts/types";
import { getMe, fetchTenant } from "../lib/api";
import { getDefaultClubSlug } from "../lib/api-config";
import {
  clearAuthSession,
  hydrateAuthSession,
  setAuthSession,
} from "../lib/auth-storage";

type AuthState = {
  ready: boolean;
  user: AuthUser | null;
  tenantSlug: string;
  branding: BrandingTokens;
  applySession: (token: string, slug: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenantSlug, setTenantSlug] = useState(getDefaultClubSlug());
  const [branding, setBranding] = useState<BrandingTokens>(resolveBranding());

  useEffect(() => {
    void (async () => {
      const { token, tenantSlug: storedSlug } = await hydrateAuthSession();
      const slug = storedSlug ?? getDefaultClubSlug();
      setTenantSlug(slug);

      try {
        const tenant = await fetchTenant(slug);
        setBranding(resolveBranding(tenant.brandingConfig, tenant.name));
      } catch {
        setBranding(resolveBranding(undefined, "Demo Club"));
      }

      if (token) {
        try {
          const me = await getMe();
          setUser(me.user);
          setTenantSlug(me.tenant.slug);
          setBranding(resolveBranding(me.tenant.brandingConfig, me.tenant.name));
        } catch {
          await clearAuthSession();
          setUser(null);
        }
      }

      setReady(true);
    })();
  }, []);

  const applySession = useCallback(async (token: string, slug: string) => {
    await setAuthSession(token, slug);
    const me = await getMe();
    setUser(me.user);
    setTenantSlug(me.tenant.slug);
    setBranding(resolveBranding(me.tenant.brandingConfig, me.tenant.name));
  }, []);

  const logout = useCallback(async () => {
    await clearAuthSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ ready, user, tenantSlug, branding, applySession, logout }),
    [ready, user, tenantSlug, branding, applySession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

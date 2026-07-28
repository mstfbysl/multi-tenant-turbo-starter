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
import { getMe } from "../lib/api";
import {
  clearAuthSession,
  getStoredTenantSlug,
  getStoredToken,
  setAuthSession,
} from "../lib/auth-storage";

type AuthState = {
  ready: boolean;
  user: AuthUser | null;
  tenantSlug: string | null;
  branding: BrandingTokens;
  applySession: (token: string, slug: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenantSlug, setTenantSlug] = useState<string | null>(getStoredTenantSlug());
  const [branding, setBranding] = useState<BrandingTokens>(resolveBranding());

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    const slug = getStoredTenantSlug();
    if (!token || !slug) {
      setUser(null);
      setTenantSlug(null);
      setBranding(resolveBranding());
      setReady(true);
      return;
    }

    try {
      const me = await getMe();
      setUser(me.user);
      setTenantSlug(me.tenant.slug);
      setBranding(resolveBranding(me.tenant.brandingConfig, me.tenant.name));
      document.documentElement.style.setProperty(
        "--primary",
        resolveBranding(me.tenant.brandingConfig, me.tenant.name).primary,
      );
    } catch {
      clearAuthSession();
      setUser(null);
      setTenantSlug(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const applySession = useCallback(
    async (token: string, slug: string) => {
      setAuthSession(token, slug);
      await refresh();
    },
    [refresh],
  );

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setTenantSlug(null);
    setBranding(resolveBranding());
  }, []);

  const value = useMemo(
    () => ({ ready, user, tenantSlug, branding, applySession, logout, refresh }),
    [ready, user, tenantSlug, branding, applySession, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

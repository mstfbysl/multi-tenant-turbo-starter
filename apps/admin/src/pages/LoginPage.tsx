import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { adminLogin, ApiError } from "../lib/api";
import { getLastTenantSlug } from "../lib/auth-storage";
import { useAuth } from "../components/AuthProvider";

export function LoginPage() {
  const { slug: routeSlug } = useParams();
  const navigate = useNavigate();
  const { user, applySession } = useAuth();
  const [slug, setSlug] = useState(routeSlug ?? getLastTenantSlug() ?? "demo");
  const [email, setEmail] = useState("club@example.com");
  const [password, setPassword] = useState("clubadmin123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const auth = await adminLogin(slug.trim().toLowerCase(), { email, password });
      await applySession(auth.accessToken, auth.tenant.slug);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Club admin</h1>
        <p>Sign in with your club slug. Seeded demo: slug <code>demo</code>.</p>
        {error ? <div className="error">{error}</div> : null}
        <div className="field">
          <label htmlFor="slug">Club slug</label>
          <input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="muted" style={{ marginTop: 16, marginBottom: 0 }}>
          New club? <Link to="/onboard">Onboard in minutes</Link>
        </p>
      </form>
    </div>
  );
}

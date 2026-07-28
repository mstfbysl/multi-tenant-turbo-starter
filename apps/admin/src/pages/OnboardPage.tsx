import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError, onboardTenant } from "../lib/api";
import { useAuth } from "../components/AuthProvider";

export function OnboardPage() {
  const navigate = useNavigate();
  const { user, applySession } = useAuth();
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const auth = await onboardTenant({
        slug: slug.trim().toLowerCase(),
        name,
        email,
        password,
      });
      await applySession(auth.accessToken, auth.tenant.slug);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Onboarding failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Onboard a club</h1>
        <p>Creates a tenant, branding defaults, and your club_admin account.</p>
        {error ? <div className="error">{error}</div> : null}
        <div className="field">
          <label htmlFor="name">Club name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="slug">Slug</label>
          <input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="my-club"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="email">Admin email</label>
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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Creating…" : "Create club"}
        </button>
        <p className="muted" style={{ marginTop: 16, marginBottom: 0 }}>
          Already have a club? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}

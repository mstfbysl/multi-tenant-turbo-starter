import { FormEvent, useState } from "react";
import { ApiError, updateBranding } from "../lib/api";
import { useAuth } from "../components/AuthProvider";

export function BrandingPage() {
  const { branding, refresh } = useAuth();
  const [clubName, setClubName] = useState(branding.club_name);
  const [primary, setPrimary] = useState(branding.primary);
  const [secondary, setSecondary] = useState(branding.secondary);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      await updateBranding({
        club_name: clubName,
        primary,
        primary_dark: primary,
        splash_bg: primary,
        secondary,
      });
      await refresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save branding");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Branding</h1>
          <p>Per-tenant tokens drive admin CSS vars and the mobile theme.</p>
        </div>
      </div>
      <form className="panel stack" onSubmit={onSubmit} style={{ maxWidth: 480 }}>
        {error ? <div className="error">{error}</div> : null}
        {saved ? <div className="muted">Saved.</div> : null}
        <div className="field">
          <label htmlFor="club_name">Club name</label>
          <input
            id="club_name"
            value={clubName}
            onChange={(e) => setClubName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="primary">Primary</label>
          <input
            id="primary"
            type="color"
            value={primary}
            onChange={(e) => setPrimary(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="secondary">Secondary</label>
          <input
            id="secondary"
            type="color"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
          />
        </div>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Saving…" : "Save branding"}
        </button>
      </form>
    </div>
  );
}

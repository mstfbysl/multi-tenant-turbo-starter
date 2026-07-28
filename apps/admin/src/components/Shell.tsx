import { NavLink } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export function Shell({ children }: { children: React.ReactNode }) {
  const { branding, tenantSlug, user, logout } = useAuth();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">{branding.club_name}</div>
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : undefined)}>
          Dashboard
        </NavLink>
        <NavLink
          to="/resources"
          className={({ isActive }) => (isActive ? "active" : undefined)}
        >
          Resources
        </NavLink>
        <NavLink
          to="/bookings"
          className={({ isActive }) => (isActive ? "active" : undefined)}
        >
          Bookings
        </NavLink>
        <NavLink
          to="/branding"
          className={({ isActive }) => (isActive ? "active" : undefined)}
        >
          Branding
        </NavLink>
        <div className="spacer" />
        <div className="muted" style={{ padding: "0 8px", fontSize: "0.8rem" }}>
          {user?.email}
          <br />
          tenant: {tenantSlug}
        </div>
        <button className="btn btn-secondary" type="button" onClick={logout}>
          Log out
        </button>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

import { useEffect, useState } from "react";
import { listBookings, listResources } from "../lib/api";
import { useAuth } from "../components/AuthProvider";

export function DashboardPage() {
  const { branding, tenantSlug } = useAuth();
  const [resources, setResources] = useState(0);
  const [bookings, setBookings] = useState(0);

  useEffect(() => {
    void Promise.all([listResources(), listBookings()]).then(([r, b]) => {
      setResources(r.length);
      setBookings(b.length);
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{branding.club_name}</h1>
          <p>
            White-label admin for tenant <code>{tenantSlug}</code>
          </p>
        </div>
      </div>
      <div className="grid">
        <div className="stat">
          <div className="label">Resources</div>
          <div className="value">{resources}</div>
        </div>
        <div className="stat">
          <div className="label">Bookings</div>
          <div className="value">{bookings}</div>
        </div>
        <div className="stat">
          <div className="label">Primary color</div>
          <div className="value" style={{ fontSize: "1.1rem", color: branding.primary }}>
            {branding.primary}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import type { Booking } from "@mts/types";
import { listBookings } from "../lib/api";

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    void listBookings().then(setBookings);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Bookings</h1>
          <p>All bookings for the current tenant.</p>
        </div>
      </div>
      <div className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Resource</th>
              <th>Member</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.resource?.name ?? b.resourceId}</td>
                <td>{b.user?.email ?? b.userId}</td>
                <td>{new Date(b.startTime).toLocaleString()}</td>
                <td>{new Date(b.endTime).toLocaleString()}</td>
                <td>
                  <span className={`badge ${b.status}`}>{b.status}</span>
                </td>
              </tr>
            ))}
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={5} className="muted">
                  No bookings yet. Create one from the mobile app.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

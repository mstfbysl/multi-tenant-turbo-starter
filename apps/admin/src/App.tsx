import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./components/AuthProvider";
import { Shell } from "./components/Shell";
import { BookingsPage } from "./pages/BookingsPage";
import { BrandingPage } from "./pages/BrandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { OnboardPage } from "./pages/OnboardPage";
import { ResourcesPage } from "./pages/ResourcesPage";

function Protected({ children }: { children: React.ReactNode }) {
  const { ready, user } = useAuth();
  if (!ready) return <div className="auth-shell">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Shell>{children}</Shell>;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/:slug/login" element={<LoginPage />} />
        <Route path="/onboard" element={<OnboardPage />} />
        <Route
          path="/"
          element={
            <Protected>
              <DashboardPage />
            </Protected>
          }
        />
        <Route
          path="/resources"
          element={
            <Protected>
              <ResourcesPage />
            </Protected>
          }
        />
        <Route
          path="/bookings"
          element={
            <Protected>
              <BookingsPage />
            </Protected>
          }
        />
        <Route
          path="/branding"
          element={
            <Protected>
              <BrandingPage />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

/** @format */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Checking session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = user?.role?.toLowerCase();
  const normalizedRoles = allowedRoles.map((allowedRole) => allowedRole.toLowerCase());
  if (normalizedRoles.length > 0 && (!role || !normalizedRoles.includes(role))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-center text-slate-200">
        <div>
          <h1 className="text-xl font-semibold">Access unavailable</h1>
          <p className="mt-2 text-sm text-slate-400">
            Your account role could not be verified for this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
}

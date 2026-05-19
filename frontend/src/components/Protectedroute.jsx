import { Navigate, Outlet } from "react-router-dom";

/**
 * ProtectedRoute
 * @param {string} allowedRole  - "admin" | "employe"
 *
 * Usage :
 *   <Route element={<ProtectedRoute allowedRole="admin" />}>
 *     <Route element={<AdminLayout />}>
 *       ...
 *     </Route>
 *   </Route>
 */
export default function ProtectedRoute({ allowedRole }) {
  const token = localStorage.getItem("token");
  const role  = localStorage.getItem("role");

  // Pas connecté → login
  if (!token) return <Navigate to="/login" replace />;

  // Connecté mais mauvais rôle → redirige vers son espace
  if (allowedRole && role !== allowedRole) {
    return <Navigate to={role === "admin" ? "/admin" : "/employe"} replace />;
  }

  return <Outlet />;
}
import { Routes, Route, Navigate } from "react-router-dom";
import Login       from "./page/Login.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import Employees   from "./page/admin/Employees.jsx";
import Rewards     from "./page/admin/Rewards.jsx";
import History     from "./page/admin/History.jsx";
import AdminDashboard    from "./page/admin/AdminDashboard.jsx";

import EmployerLayout from "./layouts/EmployeLayout.jsx";
import RecompensesPage   from "./page/employe/recompenses.jsx";
//import History     from "./page/admin/History.jsx";
import EmployeDashboard   from "./page/employe/EmployeDashboard.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login = page d'accueil */}
      <Route path="/"      element={<Login />} />
      <Route path="/login" element={<Login />} />

      {/* Admin */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index              element={<Navigate to="dashboard" replace />} />
        <Route path="employes"    element={<Employees />} />
        <Route path="dashboard"    element={<AdminDashboard />} />
        <Route path="recompenses" element={<Rewards />} />
        <Route path="historique"  element={<History />} />
        <Route path="*"           element={<Navigate to="dashboard" replace />} />
      </Route>
      {/* Empolyer */}
      <Route path="/employe" element={<EmployerLayout />}>
        <Route index              element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"    element={<EmployeDashboard />} />
       <Route path="recompenses" element={<RecompensesPage  />} />
       {/* <Route path="historique"  element={<History />} />*/}
        <Route path="*"           element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
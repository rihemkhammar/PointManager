import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";

export default function AdminLayout() {
  const userEmail =
    localStorage.getItem("userEmail") || "admin@gmail.com";

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-main)" }}>
      {/* Sidebar FIXE */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <AdminSidebar userEmail={userEmail} />
      </div>

      {/* Contenu principal avec marge */}
      <main className="ml-64 p-8 h-screen overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
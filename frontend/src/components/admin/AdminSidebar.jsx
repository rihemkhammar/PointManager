import { NavLink, useNavigate } from "react-router-dom";

const navItems = [
  { label: "Tableau de bord", path: "/admin/dashboard" },
  { label: "Employés",        path: "/admin/employes" },
  { label: "Récompenses",     path: "/admin/recompenses" },
  { label: "Historique",      path: "/admin/historique" },
];

export default function AdminSidebar({ userEmail = "admin@gmail.com" }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside
      className="w-64 min-h-screen flex flex-col border-r"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-color)" }}
    >
      {/* ── Logo ── */}
      <div
        className="flex items-center gap-3 px-6 py-5 border-b"
        style={{ borderColor: "var(--border-color)" }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          style={{
            background:
              "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
          }}
        >
          P
        </div>
        <div>
          <p
            className="font-semibold text-sm leading-tight"
            style={{ color: "var(--text-titre)" }}
          >
            Pointiva
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Administration
          </p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            className="block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150"
            style={({ isActive }) =>
              isActive
                ? { background: "var(--active-bg)", color: "var(--active-text)" }
                : { color: "var(--text-normal)" }
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div
        className="px-4 py-4 border-t flex flex-col gap-2"
        style={{ borderColor: "var(--border-color)" }}
      >
        <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
          {userEmail}
        </p>
        <button
          onClick={handleLogout}
          className="w-full py-2 rounded-lg text-sm font-semibold transition-colors duration-150 cursor-pointer"
          style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}
        >
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
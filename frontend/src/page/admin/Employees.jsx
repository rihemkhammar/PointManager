import { useEffect, useState } from "react";
import api from "../../services/api"; // axios instance

/* ─── petit composant de carte employé ─── */
function EmployeeRow({ emp, onToggle, onDelete }) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4 rounded-xl border"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-color)",
      }}
    >
      <div>
        <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
          {emp.fullName}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-normal)" }}>
          {emp.email}
          {emp.badgeUID ? ` · Badge : ${emp.badgeUID}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={
            emp.isActive
              ? { background: "#D1FAE5", color: "#065F46" }
              : { background: "#F3F4F6", color: "var(--text-muted)" }
          }
        >
          {emp.isActive ? "Actif" : "Inactif"}
        </span>
        <button
          onClick={() => onToggle(emp)}
          className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
          style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
        >
          {emp.isActive ? "Désactiver" : "Activer"}
        </button>
        <button
          onClick={() => onDelete(emp._id)}
          className="text-xs px-3 py-1 rounded-lg transition-colors duration-150"
          style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}

/* ─── Page principale ─── */
export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [error, setError]         = useState("");
  const [showForm, setShowForm]   = useState(false);

  // Champs du formulaire
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    badgeUID: "",
    isActive: true,
    sendEmail: false,
  });
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  /* ── Chargement des employés ── */
  const fetchEmployees = async () => {
    try {
      setError("");
      const { data } = await api.get("/admin/employees");
      setEmployees(data);
    } catch {
      setError("Impossible de charger les employés.");
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  /* ── Filtrage local ── */
  const filtered = employees.filter((e) => {
    const matchSearch =
      e.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      e.email?.toLowerCase().includes(search.toLowerCase()) ||
      e.badgeUID?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && e.isActive) ||
      (statusFilter === "inactive" && !e.isActive);
    return matchSearch && matchStatus;
  });

  /* ── Toggle actif/inactif ── */
  const handleToggle = async (emp) => {
    try {
      await api.patch(`/admin/employees/${emp._id}`, { isActive: !emp.isActive });
      fetchEmployees();
    } catch {
      setError("Erreur lors de la mise à jour.");
    }
  };

  /* ── Suppression ── */
  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet employé ?")) return;
    try {
      await api.delete(`/admin/employees/${id}`);
      fetchEmployees();
    } catch {
      setError("Erreur lors de la suppression.");
    }
  };

  /* ── Création ── */
  const handleCreate = async () => {
    setFormError("");
    if (!form.fullName || !form.email || !form.password) {
      setFormError("Nom, email et mot de passe sont obligatoires.");
      return;
    }
    try {
      setFormLoading(true);
      await api.post("/admin/employees", form);
      setShowForm(false);
      setForm({ fullName: "", email: "", password: "", badgeUID: "", isActive: true, sendEmail: false });
      fetchEmployees();
    } catch (err) {
      setFormError(err?.response?.data?.message || "Erreur lors de la création.");
    } finally {
      setFormLoading(false);
    }
  };

  /* ── Rendu ── */
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* En-tête */}
      <div
        className="flex items-center justify-between px-6 py-5 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>
            Gestion des employés
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            CRUD complet des comptes employés, accès et statut
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
          }}
        >
          Nouvel employé
        </button>
      </div>

      {/* Formulaire de création */}
      {showForm && (
        <div
          className="rounded-2xl p-6 flex flex-col gap-4"
          style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}
        >
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Créer un compte employé
          </h2>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { key: "fullName", placeholder: "Nom complet" },
              { key: "email",    placeholder: "Email",                   type: "email" },
              { key: "password", placeholder: "Mot de passe temporaire", type: "password" },
              { key: "badgeUID", placeholder: "UID Badge RFID" },
            ].map(({ key, placeholder, type = "text" }) => (
              <input
                key={key}
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="px-4 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
                style={{
                  borderColor: "var(--border-color)",
                  background: "var(--bg-main)",
                  color: "var(--text-titre)",
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-indigo-500"
              />
              Compte actif
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
                className="accent-indigo-500"
              />
              Envoyer les identifiants par email
            </label>
          </div>

          {formError && (
            <p className="text-sm px-4 py-2 rounded-lg" style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
              {formError}
            </p>
          )}

          <div className="flex gap-3 mt-1">
            <button
              onClick={() => { setShowForm(false); setFormError(""); }}
              className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
              style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
            >
              Annuler
            </button>
            <button
              onClick={handleCreate}
              disabled={formLoading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
              }}
            >
              {formLoading ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </div>
      )}

      {/* Barre de recherche + filtre */}
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Rechercher par nom, email ou badge"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: "var(--text-titre)",
          }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: "var(--text-normal)",
          }}
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Inactifs</option>
        </select>
      </div>

      {/* Liste des employés */}
      <div
        className="rounded-2xl p-4 flex flex-col gap-3 min-h-[160px]"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        {filtered.length === 0 ? (
          <p className="text-sm text-center my-auto py-10" style={{ color: "var(--text-muted)" }}>
            Aucun employé ne correspond aux filtres.
          </p>
        ) : (
          filtered.map((emp) => (
            <EmployeeRow key={emp._id} emp={emp} onToggle={handleToggle} onDelete={handleDelete} />
          ))
        )}
      </div>

      {/* Toast erreur global */}
      {error && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-sm font-medium shadow-lg"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
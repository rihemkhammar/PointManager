import { useEffect, useState } from "react";
import api from "../../services/api";

// ── Handlers API employes ──────────────────────────────────────
const getAllEmployes      = async ()      => (await api.get("/admin/employes/")).data;
const createEmploye      = async (data)  => (await api.post("/admin/employes/", data)).data;
const updateEmploye      = async (id, d) => (await api.put(`/admin/employes/${id}`, d)).data;
const deleteEmploye      = async (id)    => (await api.delete(`/admin/employes/${id}`)).data;
const toggleEmployeActif = async (id)    => (await api.patch(`/admin/employes/${id}/toggle-actif`)).data;

// ── Icones SVG oeil ────────────────────────────────────────────
function EyeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

// ── Champ mot de passe avec toggle ────────────────────────────
function PasswordInput({ value, onChange, placeholder, style, className }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative w-full">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
        style={{ ...style, paddingRight: "2.5rem" }}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity hover:opacity-70"
        style={{ color: "var(--text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
        tabIndex={-1}
      >
        {show ? <EyeIcon /> : <EyeOffIcon />}
      </button>
    </div>
  );
}

// ── Carte employe ──────────────────────────────────────────────
function EmployeeRow({ emp, onToggle, onDelete, onEdit, expanded, onExpand }) {
  return (
    <div
      className="rounded-2xl border overflow-hidden transition-all duration-200"
      style={{
        background: "var(--bg-surface)",
        borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
      }}
    >
      {/* Ligne principale */}
      <div className="flex items-center justify-between px-5 py-4 flex-wrap gap-3">
        {/* Avatar + infos */}
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            }}
          >
            {emp.name?.charAt(0)?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
              {emp.name}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-normal)" }}>
              {emp.email}
              {emp.uid_rfid ? ` · RFID : ${emp.uid_rfid}` : ""}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Points : {emp.solde_points ?? 0} &nbsp;·&nbsp; Cree le :{" "}
              {emp.date_creation
                ? new Date(emp.date_creation).toLocaleDateString("fr-FR")
                : "-"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={
              emp.actif
                ? { background: "#D1FAE5", color: "#065F46" }
                : { background: "#F3F4F6", color: "var(--text-muted)" }
            }
          >
            {emp.actif ? "Actif" : "Inactif"}
          </span>

          <button
            onClick={() => onExpand(emp.id)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{
              borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
              color: expanded ? "var(--active-text)" : "var(--text-normal)",
              background: expanded ? "var(--active-bg)" : "transparent",
            }}
          >
            {expanded ? "Masquer details" : "Voir details"}
          </button>

          <button
            onClick={() => onEdit(emp)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            Modifier
          </button>

          <button
            onClick={() => onToggle(emp)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            {emp.actif ? "Desactiver" : "Activer"}
          </button>

          <button
            onClick={() => onDelete(emp.id)}
            className="text-xs px-3 py-1 rounded-lg transition-colors duration-150"
            style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}
          >
            Supprimer
          </button>
        </div>
      </div>

      {/* Section details expandable */}
      {expanded && (
        <div
          className="px-5 pb-5 pt-3 border-t"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-main)" }}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: "ID",           value: emp.id },
              { label: "Nom",          value: emp.name },
              { label: "Email",        value: emp.email },
              { label: "UID RFID",     value: emp.uid_rfid ?? "Non defini" },
              { label: "Statut",       value: emp.actif ? "Actif" : "Inactif" },
              { label: "Solde points", value: emp.solde_points ?? 0 },
              {
                label: "Date creation",
                value: emp.date_creation
                  ? new Date(emp.date_creation).toLocaleString("fr-FR")
                  : "-",
              },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col gap-0.5 px-3 py-2 rounded-xl"
                style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
              >
                <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  {label}
                </span>
                <span className="text-sm font-semibold truncate" style={{ color: "var(--text-titre)" }}>
                  {String(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Modal Edition employe ──────────────────────────────────────
function EditModal({ emp, onClose, onSaved }) {
  const [form, setForm] = useState({
    name:     emp.name     ?? "",
    email:    emp.email    ?? "",
    uid_rfid: emp.uid_rfid ?? "",
    actif:    emp.actif    ?? true,
    password: "",          // champ mot de passe pour modification admin
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");

  const handleSave = async () => {
    setErr("");
    if (!form.name || !form.email) {
      setErr("Nom et email sont obligatoires.");
      return;
    }
    try {
      setLoading(true);
      // N'envoie le mot de passe que s'il est rempli
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      await updateEmploye(emp.id, payload);
      onSaved();
      onClose();
    } catch (e) {
      setErr(e?.message || "Erreur lors de la mise a jour.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    borderColor: "var(--border-color)",
    background: "var(--bg-main)",
    color: "var(--text-titre)",
  };
  const inputClass =
    "px-4 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors w-full";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.35)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-4 shadow-2xl"
        style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Modifier l employe
          </h2>
          <button
            onClick={onClose}
            className="text-lg leading-none"
            style={{ color: "var(--text-muted)" }}
          >
            x
          </button>
        </div>

        {/* Champs texte simples */}
        {[
          { key: "name",     label: "Nom complet",   type: "text" },
          { key: "email",    label: "Email",          type: "email" },
          { key: "uid_rfid", label: "UID Badge RFID", type: "text" },
        ].map(({ key, label, type }) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
              {label}
            </label>
            <input
              type={type}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />
          </div>
        ))}

        {/* Champ mot de passe avec toggle — admin peut modifier */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
            Nouveau mot de passe{" "}
            <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
              (laisser vide pour ne pas changer)
            </span>
          </label>
          <PasswordInput
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Nouveau mot de passe"
            className={inputClass}
            style={inputStyle}
          />
        </div>

        {/* Statut actif */}
        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
          <input
            type="checkbox"
            checked={form.actif}
            onChange={(e) => setForm({ ...form, actif: e.target.checked })}
            className="accent-indigo-500"
          />
          Compte actif
        </label>

        {err && (
          <p
            className="text-sm px-4 py-2 rounded-lg"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {err}
          </p>
        )}

        <div className="flex gap-3 mt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border text-sm font-medium"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
            style={{
              background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            }}
          >
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────
export default function Employees() {
  const [employees,    setEmployees]    = useState([]);
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatus]       = useState("all");
  const [error,        setError]        = useState("");
  const [showForm,     setShowForm]     = useState(false);
  const [expandedId,   setExpandedId]   = useState(null);
  const [editTarget,   setEditTarget]   = useState(null);

  const EMPTY_FORM = { name: "", email: "", password: "", uid_rfid: "", actif: true };
  const [form,        setForm]        = useState({ ...EMPTY_FORM });
  const [formError,   setFormError]   = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const inputStyle = {
    borderColor: "var(--border-color)",
    background: "var(--bg-main)",
    color: "var(--text-titre)",
  };
  const inputClass =
    "px-4 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors w-full";

  /* ── Chargement ── */
  const fetchEmployees = async () => {
    try {
      setError("");
      const data = await getAllEmployes();
      setEmployees(data);
    } catch {
      setError("Impossible de charger les employes.");
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  /* ── Filtrage ── */
  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch =
      e.name?.toLowerCase().includes(q) ||
      e.email?.toLowerCase().includes(q) ||
      e.uid_rfid?.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "active"   &&  e.actif) ||
      (statusFilter === "inactive" && !e.actif);
    return matchSearch && matchStatus;
  });

  const handleToggle = async (emp) => {
    try { await toggleEmployeActif(emp.id); fetchEmployees(); }
    catch { setError("Erreur lors de la mise a jour du statut."); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet employe ?")) return;
    try { await deleteEmploye(id); fetchEmployees(); }
    catch { setError("Erreur lors de la suppression."); }
  };

  const handleCreate = async () => {
    setFormError("");
    if (!form.name || !form.email || !form.password) {
      setFormError("Nom, email et mot de passe sont obligatoires.");
      return;
    }
    try {
      setFormLoading(true);
      await createEmploye(form);
      setShowForm(false);
      setForm({ ...EMPTY_FORM });
      fetchEmployees();
    } catch (e) {
      setFormError(e?.message || "Erreur lors de la creation.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* En-tete */}
      <div
        className="flex items-center justify-between px-6 py-5 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>
            Gestion des employes
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            CRUD complet : nom, email, RFID, statut et solde de points
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
          }}
        >
          Nouvel employe
        </button>
      </div>

      {/* Formulaire creation */}
      {showForm && (
        <div
          className="rounded-2xl p-6 flex flex-col gap-4"
          style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}
        >
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Creer un compte employe
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">

            {/* Nom */}
            <input
              type="text"
              placeholder="Nom complet"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />

            {/* Email */}
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />

            {/* Mot de passe avec toggle */}
            <PasswordInput
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Mot de passe temporaire"
              className={inputClass}
              style={inputStyle}
            />

            {/* UID RFID */}
            <input
              type="text"
              placeholder="UID Badge RFID"
              value={form.uid_rfid}
              onChange={(e) => setForm({ ...form, uid_rfid: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
            <input
              type="checkbox"
              checked={form.actif}
              onChange={(e) => setForm({ ...form, actif: e.target.checked })}
              className="accent-indigo-500"
            />
            Compte actif
          </label>

          {formError && (
            <p
              className="text-sm px-4 py-2 rounded-lg"
              style={{ background: "var(--error-bg)", color: "var(--error-text)" }}
            >
              {formError}
            </p>
          )}

          <div className="flex gap-3 mt-1">
            <button
              onClick={() => { setShowForm(false); setFormError(""); }}
              className="flex-1 py-2.5 rounded-xl border text-sm font-medium"
              style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
            >
              Annuler
            </button>
            <button
              onClick={handleCreate}
              disabled={formLoading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
              style={{
                background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
              }}
            >
              {formLoading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </div>
      )}

      {/* Barre recherche + filtre */}
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Rechercher par nom, email ou RFID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-surface)", color: "var(--text-titre)" }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-surface)", color: "var(--text-normal)" }}
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Inactifs</option>
        </select>
      </div>

      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        {filtered.length} employe{filtered.length !== 1 ? "s" : ""} affiche
        {filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Liste */}
      <div className="flex flex-col gap-3 min-h-[160px]">
        {filtered.length === 0 ? (
          <div
            className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}
          >
            Aucun employe ne correspond aux filtres.
          </div>
        ) : (
          filtered.map((emp) => (
            <EmployeeRow
              key={emp.id}
              emp={emp}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={setEditTarget}
              expanded={expandedId === emp.id}
              onExpand={handleExpand}
            />
          ))
        )}
      </div>

      {/* Modal edition */}
      {editTarget && (
        <EditModal
          emp={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={fetchEmployees}
        />
      )}

      {/* Toast erreur */}
      {error && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-sm font-medium shadow-lg z-50"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}
        >
          {error}
          <button className="ml-4 font-bold" onClick={() => setError("")}>x</button>
        </div>
      )}
    </div>
  );
}
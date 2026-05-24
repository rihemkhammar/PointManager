import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import api from "../../services/api";

// ── Champ mot de passe reutilisable ───────────────────────────
function PasswordInput({ value, onChange, placeholder, disabled }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative w-full">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors"
        style={{
          borderColor: "var(--border-color)",
          background: disabled ? "var(--bg-main)" : "var(--bg-surface)",
          color: "var(--text-titre)",
          paddingRight: "2.5rem",
          opacity: disabled ? 0.6 : 1,
        }}
      />
      {!disabled && (
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity hover:opacity-70"
          style={{ color: "var(--text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
          tabIndex={-1}
        >
          {show ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      )}
    </div>
  );
}

// ── Carte employe editable ─────────────────────────────────────
function EmployerCard({ employe, onUpdated }) {
  const [editing,      setEditing]      = useState(false);
  const [form,         setForm]         = useState({ ...employe, password: "" });
  const [loading,      setLoading]      = useState(false);
  const [err,          setErr]          = useState("");
  const [showViewPass, setShowViewPass] = useState(false); // toggle en mode lecture

  const handleSave = async () => {
    setErr("");
    if (!form.name) {
      setErr("Le nom est obligatoire.");
      return;
    }
    try {
      setLoading(true);
      const payload = { ...form };
      // N'envoie le mot de passe que s'il est rempli
      if (!payload.password) delete payload.password;
      await api.put(`/admin/employes/${employe.id}`, payload);
      onUpdated();
      setEditing(false);
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur lors de la mise a jour.");
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = { color: "var(--text-muted)" };
  const valueStyle = { color: "var(--text-titre)" };

  return (
    <div
      className="rounded-2xl border overflow-hidden transition-all duration-200"
      style={{
        background: "var(--bg-surface)",
        borderColor: editing ? "var(--active-text)" : "var(--border-color)",
      }}
    >
      {/* En-tete carte */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid var(--border-color)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            }}
          >
            {employe.name?.charAt(0)?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
              {employe.name}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {employe.email}
            </p>
          </div>
        </div>

        {!editing && (
          <button
            onClick={() => { setEditing(true); setErr(""); }}
            className="text-xs px-3 py-1.5 rounded-lg border transition-colors duration-150"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            Modifier
          </button>
        )}
      </div>

      {/* Corps carte */}
      <div className="px-5 py-5 flex flex-col gap-4">

        {editing ? (
          /* ── Mode edition ── */
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Nom */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium" style={labelStyle}>Nom complet</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
                  style={{ borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" }}
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium" style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
                  style={{ borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" }}
                />
              </div>

              {/* UID RFID */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium" style={labelStyle}>UID Badge RFID</label>
                <input
                  type="text"
                  value={form.uid_rfid ?? ""}
                  onChange={(e) => setForm({ ...form, uid_rfid: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors"
                  style={{ borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" }}
                />
              </div>

              {/* Mot de passe avec toggle — admin peut modifier */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium" style={labelStyle}>
                  Nouveau mot de passe{" "}
                  <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                    (laisser vide pour ne pas changer)
                  </span>
                </label>
                <PasswordInput
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Nouveau mot de passe"
                />
              </div>
            </div>

            {/* Statut */}
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
              <input
                type="checkbox"
                checked={form.actif ?? true}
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

            <div className="flex gap-3 pt-1">
              <button
                onClick={() => { setEditing(false); setErr(""); setForm({ ...employe, password: "" }); }}
                className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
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
          </>
        ) : (
          /* ── Mode lecture ── */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

            {[
              { label: "ID",           value: employe.id },
              { label: "Nom",          value: employe.name },
              { label: "Email",        value: employe.email },
              { label: "UID RFID",     value: employe.uid_rfid ?? "Non defini" },
              { label: "Statut",       value: employe.actif ? "Actif" : "Inactif" },
              { label: "Solde points", value: employe.solde_points ?? 0 },
              {
                label: "Date creation",
                value: employe.date_creation
                  ? new Date(employe.date_creation).toLocaleString("fr-FR")
                  : "-",
              },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col gap-0.5 px-3 py-2 rounded-xl"
                style={{ background: "var(--bg-main)", border: "1px solid var(--border-color)" }}
              >
                <span className="text-xs font-medium" style={labelStyle}>{label}</span>
                <span className="text-sm font-semibold truncate" style={valueStyle}>
                  {String(value)}
                </span>
              </div>
            ))}

            {/* Champ mot de passe masque en mode lecture avec toggle */}
            <div
              className="flex flex-col gap-0.5 px-3 py-2 rounded-xl"
              style={{ background: "var(--bg-main)", border: "1px solid var(--border-color)" }}
            >
              <span className="text-xs font-medium" style={labelStyle}>Mot de passe</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="text-sm font-semibold tracking-widest select-none"
                  style={{ color: "var(--text-titre)", letterSpacing: "0.15em" }}
                >
                  {showViewPass ? (employe.password_plain ?? "••••••••") : "••••••••"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowViewPass((v) => !v)}
                  className="flex items-center justify-center transition-opacity hover:opacity-70 ml-auto"
                  style={{ color: "var(--text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
                >
                  {showViewPass ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default EmployerCard;
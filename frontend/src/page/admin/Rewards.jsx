import { useEffect, useState } from "react";
import {getAllRecompenses, createRecompense, updateRecompense,deleteRecompense  } from "../../services/api";




/* ── Icones SVG oeil (réutilisées depuis Employees) ───────────────── */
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

/* ── Champ avec toggle visibilité (optionnel pour description longue) ─ */
function ToggleView({ value, label }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-0.5 px-3 py-2 rounded-xl"
      style={{ background: "var(--bg-main)", border: "1px solid var(--border-color)" }}>
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</span>
      <div className="flex items-center gap-2 mt-0.5">
        <span className="text-sm font-semibold truncate" style={{ color: "var(--text-titre)" }}>
          {show ? value : "••••••••"}
        </span>
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="flex items-center justify-center transition-opacity hover:opacity-70 ml-auto"
          style={{ color: "var(--text-muted)", background: "transparent", border: "none", cursor: "pointer" }}
        >
          {show ? <EyeIcon /> : <EyeOffIcon />}
        </button>
      </div>
    </div>
  );
}

/* ── Carte récompense ────────────────────────────────────────────── */
function RewardRow({ reward, onToggle, onDelete, onEdit, expanded, onExpand }) {
  const isAvailable = reward.stock === null || reward.stock > 0;
  const isActive = reward.actif && isAvailable;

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
        {/* Icône + infos */}
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            }}
          >
            {reward.icone || "🎁"}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
              {reward.libelle}
            </p>
            <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: "var(--text-normal)" }}>
              <span style={{ color: "#F59E0B" }}>●</span> {reward.cout_points} points
              {reward.stock !== null && (
                <span style={{ color: "var(--text-muted)" }}> · Stock : {reward.stock}</span>
              )}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Crée le :{" "}
              {reward.created_at
                ? new Date(reward.created_at).toLocaleDateString("fr-FR")
                : "-"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={
              isActive
                ? { background: "#D1FAE5", color: "#065F46" }
                : { background: "#F3F4F6", color: "var(--text-muted)" }
            }
          >
            {isActive ? "Disponible" : "Indisponible"}
          </span>

          <button
            onClick={() => onExpand(reward.id)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{
              borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
              color: expanded ? "var(--active-text)" : "var(--text-normal)",
              background: expanded ? "var(--active-bg)" : "transparent",
            }}
          >
            {expanded ? "Masquer détails" : "Voir détails"}
          </button>

          <button
            onClick={() => onEdit(reward)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            Modifier
          </button>

          <button
            onClick={() => onToggle(reward)}
            className="text-xs px-3 py-1 rounded-lg border transition-colors duration-150"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            {reward.actif ? "Désactiver" : "Activer"}
          </button>

          <button
            onClick={() => onDelete(reward.id)}
            className="text-xs px-3 py-1 rounded-lg transition-colors duration-150"
            style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}
          >
            Supprimer
          </button>
        </div>
      </div>

      {/* Section détails expandable */}
      {expanded && (
        <div
          className="px-5 pb-5 pt-3 border-t"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-main)" }}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: "ID", value: reward.id },
              { label: "Libellé", value: reward.libelle },
              { label: "Coût", value: `${reward.cout_points} points` },
              { label: "Stock", value: reward.stock === null ? "Illimité" : reward.stock },
              { label: "Icône", value: reward.icone || "Aucune" },
              { label: "Statut", value: reward.actif ? "Actif" : "Inactif" },
              { label: "Disponibilité", value: isAvailable ? "En stock" : "Épuisé" },
              {
                label: "Date création",
                value: reward.created_at
                  ? new Date(reward.created_at).toLocaleString("fr-FR")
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

/* ── Modal Édition récompense ────────────────────────────────────── */
function EditModal({ reward, onClose, onSaved }) {
  const [form, setForm] = useState({
    libelle:     reward.libelle     ?? "",
    cout_points: reward.cout_points ?? "",
    stock:       reward.stock === null ? "" : reward.stock,
    icone:       reward.icone       ?? "",
    actif:       reward.actif       ?? true,
    description: reward.description ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");

  const handleSave = async () => {
    setErr("");
    if (!form.libelle || !form.cout_points) {
      setErr("Libellé et coût en points sont obligatoires.");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        ...form,
        cout_points: Number(form.cout_points),
        stock: form.stock === "" ? null : Number(form.stock),
      };
      await updateRecompense(reward.id, payload);
      onSaved();
      onClose();
    } catch (e) {
      setErr(e?.message || "Erreur lors de la mise à jour.");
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
            Modifier la récompense
          </h2>
          <button
            onClick={onClose}
            className="text-lg leading-none"
            style={{ color: "var(--text-muted)" }}
          >
            ×
          </button>
        </div>

        {/* Icône + Libellé */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="🎁"
            value={form.icone}
            onChange={(e) => setForm({ ...form, icone: e.target.value })}
            className="w-16 px-3 py-2.5 rounded-xl border text-sm text-center outline-none focus:border-indigo-400 transition-colors"
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Libellé de la récompense"
            value={form.libelle}
            onChange={(e) => setForm({ ...form, libelle: e.target.value })}
            className={inputClass}
            style={inputStyle}
          />
        </div>

        {/* Coût + Stock */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
              Coût en points *
            </label>
            <input
              type="number"
              min="0"
              value={form.cout_points}
              onChange={(e) => setForm({ ...form, cout_points: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
              Stock (vide = illimité)
            </label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
            Description
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
            style={{ ...inputStyle, resize: "vertical" }}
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
          Récompense active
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

/* ── Page principale ──────────────────────────────────────────── */
export default function Rewards() {
  const [rewards,      setRewards]      = useState([]);
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatus]       = useState("all");
  const [error,        setError]        = useState("");
  const [showForm,     setShowForm]     = useState(false);
  const [expandedId,   setExpandedId]   = useState(null);
  const [editTarget,   setEditTarget]   = useState(null);

  const EMPTY_FORM = { libelle: "", cout_points: "", stock: "", icone: "", actif: true, description: "" };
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
  const fetchRewards = async () => {
    try {
      setError("");
      const data = await getAllRecompenses();
      setRewards(Array.isArray(data) ? data : []);
    } catch {
      setError("Impossible de charger les récompenses.");
    }
  };

  useEffect(() => { fetchRewards(); }, []);

  /* ── Filtrage ── */
  const filtered = rewards.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      r.libelle?.toLowerCase().includes(q) ||
      r.description?.toLowerCase().includes(q) ||
      r.icone?.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "active"   &&  r.actif) ||
      (statusFilter === "inactive" && !r.actif);
    return matchSearch && matchStatus;
  });

  const handleToggle = async (reward) => {
    try {
      // Si votre API supporte un endpoint toggle, utilisez-le ; sinon PUT avec actif inversé
      await api.patch(`/admin/recompenses/${reward.id}/toggle-actif`);
      fetchRewards();
    } catch {
      // Fallback avec PUT
      try {
        await updateRecompense(reward.id, { ...reward, actif: !reward.actif });
        fetchRewards();
      } catch {
        setError("Erreur lors de la mise à jour du statut.");
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette récompense ?")) return;
    try { await deleteRecompense(id); fetchRewards(); }
    catch { setError("Erreur lors de la suppression."); }
  };

  const handleCreate = async () => {
    setFormError("");
    if (!form.libelle || !form.cout_points) {
      setFormError("Libellé et coût en points sont obligatoires.");
      return;
    }
    try {
      setFormLoading(true);
      const payload = {
        ...form,
        cout_points: Number(form.cout_points),
        stock: form.stock === "" ? null : Number(form.stock),
      };
      await createRecompense(payload);
      setShowForm(false);
      setForm({ ...EMPTY_FORM });
      fetchRewards();
    } catch (e) {
      setFormError(e?.message || "Erreur lors de la création.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* En-tête */}
      <div
        className="flex items-center justify-between px-6 py-5 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>
            Gestion des récompenses
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            CRUD complet : libellé, coût, stock, icône et statut
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
          }}
        >
          Nouvelle récompense
        </button>
      </div>

      {/* Formulaire création */}
      {showForm && (
        <div
          className="rounded-2xl p-6 flex flex-col gap-4"
          style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}
        >
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Créer une récompense
          </h2>

          {/* Icône + Libellé */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="🎁"
              value={form.icone}
              onChange={(e) => setForm({ ...form, icone: e.target.value })}
              className="w-16 px-3 py-2.5 rounded-xl border text-sm text-center outline-none focus:border-indigo-400 transition-colors"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Libellé de la récompense *"
              value={form.libelle}
              onChange={(e) => setForm({ ...form, libelle: e.target.value })}
              className={inputClass}
              style={inputStyle}
            />
          </div>

          {/* Coût + Stock */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
                Coût en points *
              </label>
              <input
                type="number"
                min="0"
                value={form.cout_points}
                onChange={(e) => setForm({ ...form, cout_points: e.target.value })}
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
                Stock (vide = illimité)
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className={inputClass}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
              style={{ ...inputStyle, resize: "vertical" }}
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
            Récompense active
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
          placeholder="Rechercher par libellé, description ou icône"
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
          <option value="active">Actives</option>
          <option value="inactive">Inactives</option>
        </select>
      </div>

      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        {filtered.length} récompense{filtered.length !== 1 ? "s" : ""} affichée{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Liste */}
      <div className="flex flex-col gap-3 min-h-[160px]">
        {filtered.length === 0 ? (
          <div
            className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}
          >
            Aucune récompense ne correspond aux filtres.
          </div>
        ) : (
          filtered.map((reward) => (
            <RewardRow
              key={reward.id}
              reward={reward}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={setEditTarget}
              expanded={expandedId === reward.id}
              onExpand={handleExpand}
            />
          ))
        )}
      </div>

      {/* Modal édition */}
      {editTarget && (
        <EditModal
          reward={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={fetchRewards}
        />
      )}

      {/* Toast erreur */}
      {error && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-sm font-medium shadow-lg z-50"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}
        >
          {error}
          <button className="ml-4 font-bold" onClick={() => setError("")}>×</button>
        </div>
      )}
    </div>
  );
}
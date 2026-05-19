import { useEffect, useState } from "react";
import api from "../../services/api";

/* ─── Carte récompense ─── */
function RewardCard({ reward, onDelete }) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4 rounded-xl border"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-color)" }}
    >
      <div className="flex items-center gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
          style={{ background: "var(--active-bg)", color: "var(--active-text)" }}
        >
          {reward.icon || "🎁"}
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
            {reward.name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-normal)" }}>
            {reward.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-bold" style={{ color: "var(--active-text)" }}>
            {reward.pointsRequired} pts
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Stock : {reward.stock ?? "∞"}
          </p>
        </div>
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={
            reward.isVisible
              ? { background: "#D1FAE5", color: "#065F46" }
              : { background: "#F3F4F6", color: "var(--text-muted)" }
          }
        >
          {reward.isVisible ? "Visible" : "Caché"}
        </span>
        <button
          onClick={() => onDelete(reward._id)}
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
export default function Rewards() {
  const [rewards, setRewards]     = useState([]);
  const [search, setSearch]       = useState("");
  const [filter, setFilter]       = useState("all");
  const [error, setError]         = useState("");
  const [showForm, setShowForm]   = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    name: "",
    pointsRequired: "",
    stock: "",
    icon: "",
    description: "",
    isVisible: true,
  });

  /* ── Chargement ── */
  const fetchRewards = async () => {
    try {
      setError("");
      const { data } = await api.get("/admin/rewards");
      setRewards(data);
    } catch {
      setError("Impossible de charger les récompenses.");
    }
  };

  useEffect(() => { fetchRewards(); }, []);

  /* ── Filtrage ── */
  const filtered = rewards.filter((r) => {
    const matchSearch = r.name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "visible" && r.isVisible) ||
      (filter === "hidden" && !r.isVisible);
    return matchSearch && matchFilter;
  });

  /* ── Création ── */
  const handleCreate = async () => {
    setFormError("");
    if (!form.name || !form.pointsRequired) {
      setFormError("Nom et points requis sont obligatoires.");
      return;
    }
    try {
      setFormLoading(true);
      await api.post("/admin/rewards", {
        ...form,
        pointsRequired: Number(form.pointsRequired),
        stock: form.stock !== "" ? Number(form.stock) : null,
      });
      setShowForm(false);
      setForm({ name: "", pointsRequired: "", stock: "", icon: "", description: "", isVisible: true });
      fetchRewards();
    } catch (err) {
      setFormError(err?.response?.data?.message || "Erreur lors de la création.");
    } finally {
      setFormLoading(false);
    }
  };

  /* ── Suppression ── */
  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette récompense ?")) return;
    try {
      await api.delete(`/admin/rewards/${id}`);
      fetchRewards();
    } catch {
      setError("Erreur lors de la suppression.");
    }
  };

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
            Catalogue système uniquement, sans attribution directe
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

      {/* Formulaire */}
      {showForm && (
        <div
          className="rounded-2xl p-6 flex flex-col gap-4"
          style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}
        >
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Créer une récompense
          </h2>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { key: "name",           placeholder: "Nom de la récompense" },
              { key: "pointsRequired", placeholder: "Points requis",        type: "number" },
              { key: "stock",          placeholder: "Stock disponible",      type: "number" },
              { key: "icon",           placeholder: "Icône ou libellé court" },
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

          <textarea
            placeholder="Description de la récompense"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="px-4 py-3 rounded-xl border text-sm outline-none focus:border-indigo-400 transition-colors resize-y"
            style={{
              borderColor: "var(--border-color)",
              background: "var(--bg-main)",
              color: "var(--text-titre)",
            }}
          />

          <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-normal)" }}>
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              className="accent-indigo-500"
            />
            Visible dans le catalogue
          </label>

          {formError && (
            <p className="text-sm px-4 py-2 rounded-lg" style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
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

      {/* Recherche + filtre */}
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Rechercher une récompense"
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
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: "var(--text-normal)",
          }}
        >
          <option value="all">Toutes</option>
          <option value="visible">Visibles</option>
          <option value="hidden">Cachées</option>
        </select>
      </div>

      {/* Liste */}
      <div
        className="rounded-2xl p-4 flex flex-col gap-3 min-h-[160px]"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        {filtered.length === 0 ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-muted)" }}>
            Aucune récompense ne correspond aux filtres.
          </p>
        ) : (
          filtered.map((r) => (
            <RewardCard key={r._id} reward={r} onDelete={handleDelete} />
          ))
        )}
      </div>

      {/* Toast erreur */}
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
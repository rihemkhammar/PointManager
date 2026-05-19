import { useEffect, useState } from "react";
import api from "../../services/api";

/* ─── Ligne d'historique ─── */
function HistoryRow({ entry }) {
  const date = new Date(entry.createdAt);
  const formatted = date.toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div
      className="flex items-start justify-between px-5 py-4 rounded-xl border gap-4"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-color)" }}
    >
      <div className="flex-1">
        <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
          {entry.action}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-normal)" }}>
          Entité : <span className="font-medium">{entry.entity}</span>
          {entry.entityId ? ` · ID : ${entry.entityId}` : ""}
        </p>
        {entry.details && (
          <p className="text-xs mt-1 font-mono truncate max-w-lg" style={{ color: "var(--text-muted)" }}>
            {typeof entry.details === "object"
              ? JSON.stringify(entry.details)
              : entry.details}
          </p>
        )}
      </div>
      <p className="text-xs flex-shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }}>
        {formatted}
      </p>
    </div>
  );
}

/* ─── Page principale ─── */
export default function History() {
  const [logs, setLogs]         = useState([]);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [actionFilter, setAction] = useState("all");
  const [entityFilter, setEntity] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");

  /* ── Chargement ── */
  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (actionFilter !== "all") params.append("action", actionFilter);
      if (entityFilter !== "all") params.append("entity", entityFilter);
      if (dateFrom) params.append("from", dateFrom);
      if (dateTo)   params.append("to",   dateTo);

      const { data } = await api.get(`/admin/history?${params.toString()}`);
      setLogs(data);
    } catch {
      setError("Impossible de charger l'historique.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  /* ── Actions et entités uniques pour les filtres ── */
  const uniqueActions  = [...new Set(logs.map((l) => l.action))];
  const uniqueEntities = [...new Set(logs.map((l) => l.entity))];

  /* ── Filtrage local (complément du filtre serveur) ── */
  const filtered = logs.filter((l) => {
    const matchAction = actionFilter === "all" || l.action === actionFilter;
    const matchEntity = entityFilter === "all" || l.entity === entityFilter;
    return matchAction && matchEntity;
  });

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* En-tête */}
      <div
        className="flex items-center justify-between px-6 py-5 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>
            Historique système
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            Journal des actions administrateur sur les employés et récompenses
          </p>
        </div>
        <button
          onClick={fetchHistory}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
          }}
        >
          Actualiser
        </button>
      </div>

      {/* Filtres */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* Filtre actions */}
        <select
          value={actionFilter}
          onChange={(e) => setAction(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: "var(--text-normal)",
          }}
        >
          <option value="all">Toutes les actions</option>
          {uniqueActions.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        {/* Filtre entités */}
        <select
          value={entityFilter}
          onChange={(e) => setEntity(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: "var(--text-normal)",
          }}
        >
          <option value="all">Toutes les entités</option>
          {uniqueEntities.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>

        {/* Date de */}
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: dateFrom ? "var(--text-titre)" : "var(--text-muted)",
          }}
        />

        {/* Date à */}
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm outline-none"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--bg-surface)",
            color: dateTo ? "var(--text-titre)" : "var(--text-muted)",
          }}
        />
      </div>

      {/* Liste */}
      <div
        className="rounded-2xl p-4 flex flex-col gap-3 min-h-[160px]"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
      >
        {loading ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-muted)" }}>
            Chargement…
          </p>
        ) : error ? (
          <p
            className="text-sm px-4 py-3 rounded-xl"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-center py-10" style={{ color: "var(--text-muted)" }}>
            Aucune entrée dans l'historique.
          </p>
        ) : (
          filtered.map((entry, i) => <HistoryRow key={entry._id ?? i} entry={entry} />)
        )}
      </div>
    </div>
  );
}
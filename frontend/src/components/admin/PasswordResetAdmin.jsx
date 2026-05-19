import { useEffect, useState } from "react";
import {
  getAllMotPasseOublie,
  traiterMotPasseOublie,
  deleteMotPasseOublie,
} from "../../services/api";

import {
  FaLock,
  FaSyncAlt,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaCalendarAlt,
  FaUserShield,
  FaCheck,
  FaTrashAlt,
  FaSearch,
  FaInbox,
  FaTimesCircle,
  FaTimes,
  FaFilter,
} from "react-icons/fa";

/* ─── Composant utilitaire : icône avec dégradé bleu→vert ─── */
function GradientIcon({ icon: Icon, size = 20, className = "" }) {
  const id = `grad-${Icon.displayName || Math.random().toString(36).slice(2)}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`inline-block flex-shrink-0 ${className}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <foreignObject width={size} height={size}>
        <div
          xmlns="http://www.w3.org/1999/xhtml"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: size,
            height: size,
          }}
        >
          <Icon
            size={size}
            style={{
              background: "linear-gradient(135deg, #3B82F6, #10B981)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          />
        </div>
      </foreignObject>
    </svg>
  );
}

/* ─── Version simplifiée : span wrapper pour dégradé CSS ─── */
function GIcon({ icon: Icon, size = 18, style = {}, className = "" }) {
  return (
    <span
      className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{
        background: "linear-gradient(135deg, #3B82F6, #10B981)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        fontSize: size,
        lineHeight: 1,
        ...style,
      }}
    >
      <Icon size={size} />
    </span>
  );
}

/* ─── Composant : Ligne de demande ─── */
function RequestRow({ req, onProcess, onDelete }) {
  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div
      className="flex flex-col lg:flex-row lg:items-center justify-between px-6 py-5 rounded-2xl border gap-4 shadow-sm hover:shadow-md transition-shadow"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-color)",
      }}
    >
      {/* Section Infos */}
      <div className="flex-1 min-w-0 space-y-2">
        <p
          className="text-base lg:text-lg font-bold truncate"
          style={{ color: "var(--text-titre)" }}
        >
          {req.email}
        </p>

        {req.message && (
          <div
            className="text-sm lg:text-base leading-relaxed"
            style={{ color: "var(--text-normal)" }}
          >
            <span className="font-medium">Message : </span>
            {req.message}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <span
            className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full"
            style={{
              background: "var(--bg-main)",
              color: "var(--text-muted)",
            }}
          >
            <GIcon icon={FaCalendarAlt} size={13} />
            {formatDate(req.date_demande)}
          </span>

          {req.admin_id && (
            <span
              className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full"
              style={{
                background: "#EEF2FF",
                color: "#6366F1",
              }}
            >
              <GIcon icon={FaUserShield} size={13} />
              Admin #{req.admin_id}
            </span>
          )}
        </div>
      </div>

      {/* Section Actions */}
      <div className="flex items-center gap-4 flex-shrink-0 pt-2 lg:pt-0">

        {/* Badge statut */}
        <span
          className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl whitespace-nowrap shadow-sm"
          style={
            req.statut === "traite"
              ? {
                  background: "linear-gradient(135deg, #D1FAE5, #A7F3D0)",
                  color: "#065F46",
                  border: "1px solid #6EE7B7",
                }
              : {
                  background: "linear-gradient(135deg, #FEF3C7, #FDE68A)",
                  color: "#92400E",
                  border: "1px solid #FCD34D",
                }
          }
        >
          {req.statut === "traite" ? (
            <>
              <FaCheckCircle size={14} style={{ color: "#059669" }} />
              Traitee
            </>
          ) : (
            <>
              <FaClock size={14} style={{ color: "#D97706" }} />
              En attente
            </>
          )}
        </span>

        {/* Bouton Traiter */}
        {req.statut !== "traite" && (
          <button
            onClick={() => onProcess(req.id)}
            className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              borderColor: "var(--active-text)",
              color: "var(--active-text)",
              background: "var(--active-bg)",
            }}
          >
            <GIcon icon={FaCheck} size={13} />
            Marquer traitee
          </button>
        )}

        {/* Bouton Supprimer */}
        <button
          onClick={() => onDelete(req.id)}
          className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: "var(--logout-bg)",
            color: "var(--logout-text)",
            border: "1px solid #FECACA",
          }}
        >
          <FaTrashAlt size={13} style={{ color: "var(--logout-text)" }} />
          Supprimer
        </button>
      </div>
    </div>
  );
}

/* ─── Page principale ─── */
export default function PasswordResetAdmin() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      setError("");
      setLoading(true);
      const data = await getAllMotPasseOublie();
      setRequests(data);
    } catch {
      setError("Impossible de charger les demandes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filtered = requests.filter((r) => {
    const matchSearch =
      r.email?.toLowerCase().includes(search.toLowerCase()) ||
      r.message?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "all" || r.statut === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleProcess = async (id) => {
  try {
    await traiterMotPasseOublie(id);
    setSuccess("Demande marquee comme traitee");
    fetchRequests();
    setTimeout(() => setSuccess(""), 3500);
  } catch {
    setError("Erreur lors du traitement.");
  }
};


  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer definitivement cette demande ?")) return;
    try {
      await deleteMotPasseOublie(id);
      setSuccess("Demande supprimee avec succes");
      fetchRequests();
      setTimeout(() => setSuccess(""), 3500);
    } catch {
      setError("Erreur lors de la suppression.");
    }
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.statut === "en_attente").length,
    treated: requests.filter((r) => r.statut === "traite").length,
  };

  // Stats avec icones React Icons
  const statCards = [
    {
      label: "Total des demandes",
      val: stats.total,
      color: "var(--text-titre)",
      bg: "var(--bg-main)",
      icon: FaClipboardList,
    },
    {
      label: "En attente",
      val: stats.pending,
      color: "#92400E",
      bg: "#FFFBEB",
      icon: FaClock,
    },
    {
      label: "Deja traitees",
      val: stats.treated,
      color: "#065F46",
      bg: "#ECFDF5",
      icon: FaCheckCircle,
    },
  ];

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto px-4 py-6">

      {/* EN-TETE */}
      <div
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-8 py-6 rounded-3xl shadow-sm"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
        }}
      >
        <div className="space-y-2">
          <h1
            className="flex items-center gap-3 text-3xl font-extrabold tracking-tight"
            style={{ color: "var(--text-titre)" }}
          >
            <GIcon icon={FaLock} size={28} />
            Demandes de mot de passe oublie
          </h1>
          <p className="text-lg" style={{ color: "var(--text-normal)" }}>
            Consultez, traitez et gerez les demandes de reinitialisation
          </p>
        </div>
        <button
          onClick={fetchRequests}
          className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-base font-bold text-white transition-all hover:opacity-95 hover:shadow-lg active:scale-[0.98]"
          style={{
            background:
              "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
          }}
        >
          <FaSyncAlt size={16} />
          Actualiser la liste
        </button>
      </div>

      {/* STATS RAPIDES */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="px-6 py-5 rounded-2xl flex items-center justify-between shadow-sm"
            style={{
              background: stat.bg,
              border: "1px solid var(--border-color)",
            }}
          >
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.label}
              </p>
              <p
                className="text-3xl font-extrabold mt-1"
                style={{ color: stat.color }}
              >
                {stat.val}
              </p>
            </div>
            <GIcon icon={stat.icon} size={36} style={{ opacity: 0.7 }} />
          </div>
        ))}
      </div>

      {/* BARRE DE RECHERCHE + FILTRES */}
      <div
        className="flex flex-col lg:flex-row gap-4 p-5 rounded-2xl"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
        }}
      >
        <div className="flex-1 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <GIcon icon={FaSearch} size={16} />
          </span>
          <input
            type="text"
            placeholder="Rechercher par email ou par message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-4 rounded-xl border-2 text-base outline-none focus:border-indigo-400 transition-colors"
            style={{
              borderColor: "var(--border-color)",
              background: "var(--bg-main)",
              color: "var(--text-titre)",
            }}
          />
        </div>

        <div className="flex items-center gap-3">
          <span
            className="flex items-center gap-1.5 text-sm font-medium"
            style={{ color: "var(--text-normal)" }}
          >
            <GIcon icon={FaFilter} size={13} />
            Filtrer par :
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-5 py-4 rounded-xl border-2 text-base font-medium outline-none focus:border-indigo-400 transition-colors cursor-pointer"
            style={{
              borderColor: "var(--border-color)",
              background: "var(--bg-surface)",
              color: "var(--text-titre)",
            }}
          >
            <option value="all">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="traite">Traitees</option>
          </select>
        </div>
      </div>

      {/* LISTE DES DEMANDES */}
      <div
        className="rounded-3xl p-6 flex flex-col gap-4 min-h-[280px] shadow-sm"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
        }}
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div
              className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin"
              style={{
                borderColor: "var(--border-color)",
                borderTopColor: "var(--gradient-start)",
              }}
            />
            <p
              className="text-lg font-medium"
              style={{ color: "var(--text-normal)" }}
            >
              Chargement des demandes...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <GIcon icon={FaInbox} size={52} style={{ opacity: 0.5 }} />
            <p
              className="text-lg font-medium"
              style={{ color: "var(--text-titre)" }}
            >
              {search || statusFilter !== "all"
                ? "Aucune demande ne correspond a votre recherche."
                : "Aucune demande pour le moment."}
            </p>
            <p className="text-base" style={{ color: "var(--text-muted)" }}>
              Les nouvelles demandes apparaitront ici automatiquement.
            </p>
          </div>
        ) : (
          <>
            <div
              className="flex items-center justify-between px-2 pb-2 border-b"
              style={{ borderColor: "var(--border-color)" }}
            >
              <p
                className="text-base font-semibold"
                style={{ color: "var(--text-normal)" }}
              >
                {filtered.length} resultat
                {filtered.length > 1 ? "s" : ""} trouve
                {filtered.length > 1 ? "s" : ""}
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                style={{
                  color: "var(--active-text)",
                  background: "var(--active-bg)",
                }}
              >
                <GIcon icon={FaTimes} size={12} />
                Reinitialiser les filtres
              </button>
            </div>

            <div className="space-y-3">
              {filtered.map((req) => (
                <RequestRow
                  key={req.id}
                  req={req}
                  onProcess={handleProcess}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* TOASTS DE FEEDBACK */}
      {error && (
        <div
          className="fixed bottom-8 left-1/2 -translate-x-1/2 px-7 py-4 rounded-2xl text-base font-semibold shadow-2xl z-50 flex items-center gap-3"
          style={{
            background: "var(--error-bg)",
            color: "var(--error-text)",
            border: "2px solid #FECACA",
          }}
        >
          <FaTimesCircle size={20} style={{ color: "#EF4444" }} />
          {error}
        </div>
      )}

      {success && (
        <div
          className="fixed bottom-8 left-1/2 -translate-x-1/2 px-7 py-4 rounded-2xl text-base font-semibold shadow-2xl z-50 flex items-center gap-3"
          style={{
            background: "#D1FAE5",
            color: "#065F46",
            border: "2px solid #A7F3D0",
          }}
        >
          <FaCheckCircle size={20} style={{ color: "#10B981" }} />
          {success}
        </div>
      )}
    </div>
  );
}
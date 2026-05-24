import { useEffect, useState } from "react";
import {
  getAllRecompensesEmploye,
  getHistoriqueEchanges,
  effectuerEchange,
  
} from "../../services/api";
import { useSoldePoints } from "../../components/employe/Usesoldepoints";
import {
  HiOutlineGift,
  HiOutlineStar,
  HiOutlineShoppingCart,
  HiOutlineCalendar,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineExclamation,
 
} from "react-icons/hi";

// ── Helpers ──────────────────────────────────────────────
const safeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.data && Array.isArray(data.data)) return data.data;
  if (data?.recompenses && Array.isArray(data.recompenses)) return data.recompenses;
  if (data?.results && Array.isArray(data.results)) return data.results;
  return [];
};

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "–";

const fmtDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "–";

// ── Icône Récompense ─────────────────────────────────────
// ── Icône Récompense ─────────────────────────────────────
function RewardIcon({ icone, size = 48 }) {
  return (
    <div
      className="rounded-xl flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: "var(--bg-main)",
        border: "1.5px solid var(--border-color)",
        fontSize: size * 0.5,
        lineHeight: 1,
      }}
    >
      {icone || "🎁"}
    </div>
  );
}

// ── Carte Récompense ─────────────────────────────────────
function RecompenseCard({ recompense, soldePoints, onEchange, loading }) {
  const peutEchanger = soldePoints >= recompense.cout_points && recompense.stock > 0;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-3 transition-all duration-300"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-color)",
        boxShadow: isHovered ? "0 8px 24px rgba(0,0,0,0.1)" : "none",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header avec icône et statut stock */}
      <div className="flex items-start justify-between">
        <RewardIcon icone={recompense.icone || "🎁"} size={48} />
        <span
          className="text-xs px-2 py-1 rounded-full font-semibold"
          style={{
            background: recompense.stock > 0 ? "#DBEAFE" : "#FEE2E2",
            color: recompense.stock > 0 ? "#1E40AF" : "#991B1B",
          }}
        >
          {recompense.stock > 0 ? `${recompense.stock} en stock` : "Épuisé"}
        </span>
      </div>

      {/* Titre et description */}
      <div>
        <h3 className="text-sm font-bold" style={{ color: "var(--text-titre)" }}>
          {recompense.libelle}
        </h3>
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
          {recompense.description || "Récompense attractive"}
        </p>
      </div>

      {/* Points requis */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-xl"
        style={{ background: "var(--bg-main)" }}
      >
        <HiOutlineStar className="w-4 h-4" style={{ color: "var(--active-text)" }} />
        <span className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
          {recompense.cout_points} points
        </span>
      </div>

      {/* Bouton Échanger */}
      <button
        onClick={() => onEchange(recompense.id)}
        disabled={!peutEchanger || loading}
        className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
          peutEchanger ? "cursor-pointer" : "cursor-not-allowed opacity-50"
        }`}
        style={{
          background: peutEchanger
            ? "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))"
            : "var(--border-color)",
          color: "white",
        }}
      >
        {loading ? (
          <>
            <div
              className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: "white", borderTopColor: "transparent" }}
            />
            Échange...
          </>
        ) : (
          <>
            <HiOutlineShoppingCart className="w-4 h-4" />
            Échanger
          </>
        )}
      </button>

      {/* Message insuffisant points */}
      {!peutEchanger && soldePoints < recompense.cout_points && (
        <p className="text-xs px-2 py-1 rounded-lg flex items-center gap-1"
          style={{ background: "#FEF3C7", color: "#92400E" }}>
          <HiOutlineExclamation className="w-3 h-3" />
          {recompense.cout_points - soldePoints} points manquants
        </p>
      )}
    </div>
  );
}

// ── Ligne Historique Échange ─────────────────────────────
function EchangeRow({ echange, recompenses }) {
  const recompense = recompenses.find(r => r.id === echange.recompense_id);
  const isRecent = echange?.date_echange &&
    new Date(echange.date_echange).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;

  return (
    <div
      className="flex items-center justify-between px-4 py-3 rounded-xl"
      style={{
        background: isRecent ? "var(--active-text)08" : "var(--bg-main)",
        border: `1px solid ${isRecent ? "var(--active-text)30" : "var(--border-color)"}`,
      }}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
       <div
  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
  style={{
    background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
    border: "1.5px solid var(--border-color)",
    fontSize: 20,
    lineHeight: 1,
  }}
>
  {recompense?.icone || "🎁"}
</div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--text-titre)" }}>
            {recompense?.libelle || `Récompense #${echange.recompense_id}`}
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {fmtDateTime(echange.date_echange)}
            {isRecent && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full text-xs"
                style={{ background: "#FEF3C7", color: "#92400E" }}>
                Récent
              </span>
            )}
          </p>
        </div>
      </div>
      <span
        className="text-xs font-bold px-3 py-1 rounded-full flex-shrink-0 ml-2"
        style={{ background: "#DBEAFE", color: "#1E40AF" }}
      >
        -{echange.points_utilises} pts
      </span>
    </div>
  );
}

// ── Statistiques ─────────────────────────────────────────
function StatSummary({ label, value, color, icon: Icon }) {
  return (
    <div
      className="rounded-2xl px-5 py-4 flex items-center gap-4"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: color + "18" }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold leading-tight" style={{ color: "var(--text-titre)" }}>
          {value}
        </p>
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          {label}
        </p>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  🎁 PAGE RÉCOMPENSES ET ÉCHANGES
// ════════════════════════════════════════════════════════════
export default function RecompensesPage() {
  const [recompenses, setRecompenses] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingEchange, setLoadingEchange] = useState(null);
  const [activeTab, setActiveTab] = useState("recompenses"); // "recompenses" | "historique"

  // Utiliser le hook pour synchroniser le solde
  const { soldePoints, loading: loadingSolde, error: errorSolde, refreshSolde } = useSoldePoints();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const [recData, histData] = await Promise.all([
        getAllRecompensesEmploye(),
        getHistoriqueEchanges(),
      ]);
      setRecompenses(safeArray(recData));
      setHistorique(safeArray(histData));
    } catch (e) {
      setError(e.message || "Erreur de chargement des récompenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEchange = async (recompenseId) => {
    const recompense = recompenses.find(r => r.id === recompenseId);
    if (!recompense) return;

    if (soldePoints < recompense.cout_points) {
      setError(`Points insuffisants (${recompense.cout_points - soldePoints} manquants)`);
      return;
    }

    try {
      setLoadingEchange(recompenseId);
      setError("");
      await effectuerEchange(recompenseId);
      
      setSuccess(`Récompense "${recompense.libelle}" échangée avec succès !`);
      
      // Recharger les données ET le solde depuis l'API
      setTimeout(async () => {
        await Promise.all([fetchData(), refreshSolde()]);
        setSuccess("");
      }, 1500);
    } catch (e) {
      setError(e.message || "Erreur lors de l'échange");
    } finally {
      setLoadingEchange(null);
    }
  };

  // Calculs
  const recompensesActives = recompenses.filter(r => r.actif && r.stock > 0);
  const totalEchanges = historique.length;
  const pointsUtilises = historique.reduce((sum, e) => sum + (e?.points_utilises ?? 0), 0);

  // Loading
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "var(--active-text)", borderTopColor: "transparent" }}
        />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Chargement des récompenses...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto">
      {/* Erreur globale */}
      {error && (
        <div
          className="rounded-2xl px-4 py-3 text-sm flex items-center gap-2"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}
        >
          <HiOutlineXCircle className="w-4 h-4" /> {error}
          <button className="ml-auto font-bold" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {/* Succès */}
      {success && (
        <div
          className="rounded-2xl px-4 py-3 text-sm flex items-center gap-2"
          style={{ background: "#D1FAE5", color: "#065F46", border: "1px solid #A7F3D0" }}
        >
          <HiOutlineCheckCircle className="w-4 h-4" /> {success}
          <button className="ml-auto font-bold" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      {/* ══ HERO SECTION ═════════════════════════════════════ */}
      <div
        className="rounded-2xl p-6 flex items-center justify-between gap-4 flex-wrap"
        style={{
          background: "linear-gradient(135deg, var(--gradient-start) 0%, var(--gradient-end) 100%)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        }}
      >
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <HiOutlineGift className="w-8 h-8" /> Récompenses
          </h1>
          <p className="text-sm text-white/80 mt-1">
            Échangez vos points contre des récompenses attrayantes
          </p>
        </div>

        {/* Solde Points Prominent */}
        <div
          className="rounded-2xl px-6 py-4 flex items-center gap-3"
          style={{ background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)" }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.25)" }}>
            <HiOutlineStar className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-white/70">Solde de points</p>
            <p className="text-2xl font-bold text-white">{soldePoints}</p>
          </div>
        </div>
      </div>

      {/* ══ STATISTIQUES ═════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatSummary
          icon={HiOutlineGift}
          label="Récompenses disponibles"
          value={recompensesActives.length}
          color="var(--active-text)"
        />
        <StatSummary
          icon={HiOutlineShoppingCart}
          label="Échanges effectués"
          value={totalEchanges}
          color="#F59E0B"
        />
        <StatSummary
          icon={HiOutlineStar}
          label="Points utilisés"
          value={pointsUtilises}
          color="#10B981"
        />
      </div>

      {/* ══ ONGLETS ══════════════════════════════════════════ */}
      <div className="flex gap-2 rounded-2xl p-1"
        style={{ background: "var(--bg-main)", border: "1px solid var(--border-color)" }}>
        <button
          onClick={() => setActiveTab("recompenses")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeTab === "recompenses"
              ? "text-white"
              : "text-var(--text-normal)"
          }`}
          style={{
            background: activeTab === "recompenses"
              ? "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))"
              : "transparent",
            color: activeTab === "recompenses" ? "white" : "var(--text-normal)",
          }}
        >
          <HiOutlineGift className="w-4 h-4 inline mr-1" /> Récompenses
        </button>
        <button
          onClick={() => setActiveTab("historique")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition`}
          style={{
            background: activeTab === "historique"
              ? "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))"
              : "transparent",
            color: activeTab === "historique" ? "white" : "var(--text-normal)",
          }}
        >
          <HiOutlineCalendar className="w-4 h-4 inline mr-1" /> Historique
        </button>
      </div>

      {/* ══ CONTENU ONGLETS ══════════════════════════════════ */}

      {/* TAB: RÉCOMPENSES */}
      {activeTab === "recompenses" && (
        <div>
          {recompensesActives.length === 0 ? (
            <div className="py-16 text-center">
              <HiOutlineGift className="w-12 h-12 mx-auto mb-3" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Aucune récompense disponible pour le moment.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recompensesActives.map(recompense => (
                <RecompenseCard
                  key={recompense.id}
                  recompense={recompense}
                  soldePoints={soldePoints}
                  onEchange={handleEchange}
                  loading={loadingEchange === recompense.id}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: HISTORIQUE */}
      {activeTab === "historique" && (
        <div
          className="rounded-2xl p-5"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}
        >
          <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-titre)" }}>
            Historique des échanges
          </h2>

          {historique.length === 0 ? (
            <div className="py-10 text-center">
              <HiOutlineCalendar className="w-10 h-10 mx-auto mb-2" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Aucun échange enregistré.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {historique
                .sort((a, b) => new Date(b.date_echange) - new Date(a.date_echange))
                .map((echange, i) => (
                  <EchangeRow
                    key={echange?.id ?? i}
                    echange={echange}
                    recompenses={recompenses}
                  />
                ))}
            </div>
          )}
        </div>
      )}

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
      <div
        className="text-center px-6 py-4 rounded-2xl text-sm flex items-center justify-center gap-2"
        style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}
      >
        <HiOutlineGift size={13} />
        Espace Récompenses · Échanges simplifié
      </div>
    </div>
  );
}
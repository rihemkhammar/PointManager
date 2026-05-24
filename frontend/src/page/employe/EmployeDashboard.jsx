import { useEffect, useState } from "react";
import {
  getProfil,
  updateProfil,
  updatePassword,
  getPointagesEmploye,
} from "../../services/api";
import {
  HiOutlineUser,
  HiOutlineMail,

  HiOutlineIdentification,
  HiOutlineClock,
  HiOutlineStar,
  HiOutlineTrendingUp,
  HiOutlineCalendar,
  HiOutlinePencil,
  HiOutlineLockClosed,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineFingerPrint,
  HiOutlineRefresh,
  HiOutlineStatusOnline,
  HiOutlineStatusOffline,
} from "react-icons/hi";
import { FaUserTie } from "react-icons/fa";

// ── Helpers ──────────────────────────────────────────────
const safeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.data      && Array.isArray(data.data))      return data.data;
  if (data?.pointages && Array.isArray(data.pointages)) return data.pointages;
  if (data?.results   && Array.isArray(data.results))   return data.results;
  return [];
};

// Employe.to_dict() → id, name, email, uid_rfid, actif, date_creation, solde_points
// Pointage.to_dict() → id, employe_id, uid_rfid, date_heure, points_gagnes

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", {
        day: "2-digit", month: "long", year: "numeric",
      })
    : "–";

const fmtDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("fr-FR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "–";

const fmtTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : "–";

// ── Avatar initiales ─────────────────────────────────────
function Avatar({ name, size = 68 }) {
  const initials = (name || "?")
    .split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.36,
        background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
        boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
      }}
    >
      {initials}
    </div>
  );
}

// ── Carte stat ───────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, sub }) {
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
        <p className="text-2xl font-bold leading-tight" style={{ color: "var(--text-titre)" }}>{value}</p>
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: "var(--text-normal)" }}>{sub}</p>}
      </div>
    </div>
  );
}

// ── Champ info profil ─────────────────────────────────────
function InfoField({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
      style={{ background: "var(--bg-main)", border: "1px solid var(--border-color)" }}>
      <Icon className="w-4 h-4 flex-shrink-0" style={{ color: "var(--text-muted)" }} />
      <div className="min-w-0">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className={`text-sm font-semibold truncate ${mono ? "font-mono" : ""}`}
          style={{ color: "var(--text-titre)" }}>
          {value || "–"}
        </p>
      </div>
    </div>
  );
}

// ── Modal Modifier Profil ─────────────────────────────────
// Employe fields: name, email (uid_rfid en lecture seule, géré par badge RFID)
function EditProfilModal({ profil, onClose, onSaved }) {
  const [form, setForm] = useState({
    name:  profil?.name  || "",
    email: profil?.email || "",
  });
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState("");
  const [success, setSuccess] = useState(false);

  const inputStyle = {
    borderColor: "var(--border-color)",
    background:  "var(--bg-main)",
    color:       "var(--text-titre)",
  };
  const cls = "px-4 py-2.5 rounded-xl border text-sm outline-none w-full focus:border-indigo-400";

  const handleSave = async () => {
    setErr(""); setSuccess(false);
    if (!form.name.trim())  return setErr("Le nom est requis.");
    if (!form.email.trim()) return setErr("L'email est requis.");
    try {
      setLoading(true);
      await updateProfil(form);
      setSuccess(true);
      setTimeout(() => { onSaved(); onClose(); }, 900);
    } catch (e) {
      setErr(e.message || "Erreur serveur");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)" }}>
      <div className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}>
        <div className="flex justify-between items-center">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Modifier mon profil
          </h2>
          <button onClick={onClose} style={{ color: "var(--text-muted)" }} className="text-xl leading-none">×</button>
        </div>

        {/* name */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1"
            style={{ color: "var(--text-normal)" }}>
            <HiOutlineUser className="w-3.5 h-3.5" /> Nom complet *
          </label>
          <input type="text" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            className={cls} style={inputStyle} placeholder="ex: Ahmed Ben Ali" />
        </div>

        {/* email */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1"
            style={{ color: "var(--text-normal)" }}>
            <HiOutlineMail className="w-3.5 h-3.5" /> Email *
          </label>
          <input type="email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            className={cls} style={inputStyle} placeholder="exemple@email.com" />
        </div>

        {/* uid_rfid — lecture seule */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1"
            style={{ color: "var(--text-muted)" }}>
            <HiOutlineFingerPrint className="w-3.5 h-3.5" /> Badge RFID (non modifiable)
          </label>
          <div className="px-4 py-2.5 rounded-xl border text-sm font-mono"
            style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }}>
            {profil?.uid_rfid || "Non assigné"}
          </div>
        </div>

        {err && (
          <p className="text-sm px-3 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {err}
          </p>
        )}
        {success && (
          <p className="text-sm px-3 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "#D1FAE5", color: "#065F46" }}>
            <HiOutlineCheckCircle className="w-4 h-4" /> Profil mis à jour !
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-sm"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>
            Annuler
          </button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))" }}>
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal Mot de Passe ────────────────────────────────────
function PasswordModal({ onClose }) {
  const [form, setForm] = useState({ old: "", new: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState("");
  const [success, setSuccess] = useState(false);

  const inputStyle = {
    borderColor: "var(--border-color)",
    background:  "var(--bg-main)",
    color:       "var(--text-titre)",
  };
  const cls = "px-4 py-2.5 rounded-xl border text-sm outline-none w-full focus:border-indigo-400";

  const handleSave = async () => {
    setErr(""); setSuccess(false);
    if (!form.old)                  return setErr("Ancien mot de passe requis.");
    if (form.new.length < 6)        return setErr("Minimum 6 caractères.");
    if (form.new !== form.confirm)  return setErr("Les mots de passe ne correspondent pas.");
    try {
      setLoading(true);
      await updatePassword(form.old, form.new);
      setSuccess(true);
      setTimeout(onClose, 1200);
    } catch (e) {
      setErr(e.message || "Erreur serveur");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)" }}>
      <div className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}>
        <div className="flex justify-between items-center">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            Changer le mot de passe
          </h2>
          <button onClick={onClose} style={{ color: "var(--text-muted)" }} className="text-xl leading-none">×</button>
        </div>

        {[
          { key: "old",     label: "Ancien mot de passe" },
          { key: "new",     label: "Nouveau mot de passe (min. 6 car.)" },
          { key: "confirm", label: "Confirmer le nouveau" },
        ].map(({ key, label }) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>{label}</label>
            <input type="password" value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              className={cls} style={inputStyle} />
          </div>
        ))}

        {err && (
          <p className="text-sm px-3 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {err}
          </p>
        )}
        {success && (
          <p className="text-sm px-3 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "#D1FAE5", color: "#065F46" }}>
            <HiOutlineCheckCircle className="w-4 h-4" /> Mot de passe mis à jour !
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-sm"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>
            Annuler
          </button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))" }}>
            {loading ? "Mise à jour..." : "Mettre à jour"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  🏠 DASHBOARD EMPLOYÉ
// ════════════════════════════════════════════════════════════
export default function EmployeDashboard() {
  const [profil,    setProfil]    = useState(null);   // Employe.to_dict()
  const [pointages, setPointages] = useState([]);     // Pointage.to_dict()[]
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");
  const [showEdit,  setShowEdit]  = useState(false);
  const [showPwd,   setShowPwd]   = useState(false);

  const employeId = localStorage.getItem("userId");

  const fetchData = async () => {
    try {
      setLoading(true); setError("");
      const [profilData, ptData] = await Promise.all([
        getProfil(),
        getPointagesEmploye(employeId),
      ]);
      // getProfil retourne { profil: {...} } selon le log console
      setProfil(profilData?.profil || profilData?.user || profilData?.employe || profilData);
      setPointages(safeArray(ptData));
    } catch (e) {
      setError(e.message || "Erreur de chargement des données");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // ── Calculs depuis Pointage.to_dict() ────────────────────
  const safePt = Array.isArray(pointages) ? pointages : [];

  // points_gagnes : champ direct du modèle Pointage
  const totalPtsGagnes = safePt.reduce((s, p) => s + (p?.points_gagnes ?? 0), 0);

  // Pointages aujourd'hui
  const todayCount = safePt.filter(p => {
    if (!p?.date_heure) return false;
    return new Date(p.date_heure).toDateString() === new Date().toDateString();
  }).length;

  // Pointages ce mois
  const monthCount = safePt.filter(p => {
    if (!p?.date_heure) return false;
    const d = new Date(p.date_heure);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  // Mini-graphe 7 jours
  const last7 = (() => {
    const now = new Date();
    const days = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      days[d.toDateString()] = 0;
    }
    safePt.forEach(p => {
      if (!p?.date_heure) return;
      const key = new Date(p.date_heure).toDateString();
      if (key in days) days[key]++;
    });
    return Object.entries(days).map(([dateStr, count]) => ({
      label: new Date(dateStr).toLocaleDateString("fr-FR", { weekday: "short" }),
      count,
    }));
  })();
  const maxCount = Math.max(...last7.map(d => d.count), 1);

  // 5 derniers pointages triés par date_heure desc
  const recentPt = [...safePt]
    .sort((a, b) => new Date(b.date_heure) - new Date(a.date_heure))
    .slice(0, 5);

  // ── Employe fields ────────────────────────────────────────
  const nom          = profil?.name          || "–";
  const email        = profil?.email         || "–";
  const uid_rfid     = profil?.uid_rfid      || "Non assigné";
  const actif        = profil?.actif;
  const dateCreation = profil?.date_creation;
  const soldePoints  = profil?.solde_points  ?? 0;

  // ── Loading ───────────────────────────────────────────────
  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: "var(--active-text)", borderTopColor: "transparent" }} />
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>Chargement du tableau de bord...</p>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* Erreur globale */}
      {error && (
        <div className="rounded-2xl px-4 py-3 text-sm flex items-center gap-2"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}>
          <HiOutlineXCircle className="w-4 h-4" /> {error}
          <button className="ml-auto font-bold" onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* ══ HERO PROFIL ══════════════════════════════════════ */}
      <div className="rounded-2xl p-6 flex items-start gap-5 flex-wrap"
        style={{
          background: "linear-gradient(135deg, var(--gradient-start) 0%, var(--gradient-end) 100%)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        }}>
        <Avatar name={nom} size={72} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-white">{nom}</h1>
            {/* actif : Boolean du modèle Employe */}
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1"
              style={{
                background: actif ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.2)",
                color: "white",
              }}>
              {actif
                ? <><HiOutlineStatusOnline className="w-3 h-3" /> Actif</>
                : <><HiOutlineStatusOffline className="w-3 h-3" /> Inactif</>
              }
            </span>
          </div>

          <p className="text-sm text-white/80 mt-1 flex items-center gap-1.5">
            <HiOutlineMail className="w-3.5 h-3.5" /> {email}
          </p>

          {/* uid_rfid : champ du modèle Employe */}
          <p className="text-sm text-white/70 mt-0.5 flex items-center gap-1.5 font-mono">
            <HiOutlineFingerPrint className="w-3.5 h-3.5" /> Badge : {uid_rfid}
          </p>

          {/* date_creation : champ du modèle Employe */}
          <p className="text-xs text-white/60 mt-1.5">
            Membre depuis le {fmtDate(dateCreation)}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap self-start">
          <button onClick={() => setShowEdit(true)}
            className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition"
            style={{ background: "rgba(255,255,255,0.22)", color: "white" }}>
            <HiOutlinePencil className="w-4 h-4" /> Modifier
          </button>
          <button onClick={() => setShowPwd(true)}
            className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition"
            style={{ background: "rgba(255,255,255,0.14)", color: "white" }}>
            <HiOutlineLockClosed className="w-4 h-4" /> Mot de passe
          </button>
          <button onClick={fetchData}
            className="p-2 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.12)", color: "white" }}
            title="Actualiser">
            <HiOutlineRefresh className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ══ CARTES STATS ═════════════════════════════════════ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* solde_points : champ Employe (mis à jour par le backend) */}
        <StatCard icon={HiOutlineStar}        label="Solde de points"   value={soldePoints}      color="var(--active-text)"  />
        <StatCard icon={HiOutlineClock}        label="Total pointages"   value={safePt.length}    color="#6366F1"             />
        <StatCard icon={HiOutlineCalendar}     label="Aujourd'hui"       value={todayCount}       color="#F59E0B" sub="pointages" />
        <StatCard icon={HiOutlineTrendingUp}   label="Points gagnés"     value={totalPtsGagnes}   color="#10B981" sub="historique" />
      </div>

      {/* ══ INFOS PROFIL DÉTAILLÉES ═══════════════════════════ */}
      <div className="rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-titre)" }}>
          Informations du compte
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoField icon={HiOutlineUser}         label="Nom complet"      value={nom} />
          <InfoField icon={HiOutlineMail}          label="Adresse email"    value={email} />
          <InfoField icon={HiOutlineFingerPrint}   label="Badge RFID (UID)" value={uid_rfid} mono />
          <InfoField icon={HiOutlineCalendar}      label="Membre depuis"    value={fmtDate(dateCreation)} />
          <InfoField icon={HiOutlineStar}          label="Solde de points"  value={`${soldePoints} pts`} />
          <InfoField icon={HiOutlineIdentification} label="ID employé"      value={`#${profil?.id ?? "–"}`} mono />
        </div>
      </div>

      {/* ══ GRAPHE 7 JOURS ═══════════════════════════════════ */}
      <div className="rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
            Activité — 7 derniers jours
          </h2>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {monthCount} ce mois
          </span>
        </div>
        <div className="flex items-end gap-2 h-28">
          {last7.map(({ label, count }) => (
            <div key={label} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                {count > 0 ? count : ""}
              </span>
              <div
                className="w-full rounded-t-lg transition-all duration-300"
                style={{
                  height: `${Math.max((count / maxCount) * 88, count > 0 ? 8 : 3)}px`,
                  background: count > 0
                    ? "linear-gradient(180deg, var(--gradient-start), var(--gradient-end))"
                    : "var(--border-color)",
                  opacity: count > 0 ? 1 : 0.4,
                }}
              />
              <span className="text-xs capitalize" style={{ color: "var(--text-muted)" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ══ DERNIERS POINTAGES ═══════════════════════════════ */}
      <div className="rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
            Derniers pointages
          </h2>
          <span className="text-xs px-2.5 py-1 rounded-full"
            style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}>
            5 récents
          </span>
        </div>

        {recentPt.length === 0 ? (
          <div className="py-10 text-center">
            <HiOutlineClock className="w-10 h-10 mx-auto mb-2" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Aucun pointage enregistré.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recentPt.map((p, i) => {
              // Pointage.to_dict() → id, employe_id, uid_rfid, date_heure, points_gagnes
              const isToday = p?.date_heure &&
                new Date(p.date_heure).toDateString() === new Date().toDateString();
              return (
                <div key={p?.id ?? i}
                  className="flex items-center justify-between px-4 py-3 rounded-xl"
                  style={{
                    background: isToday ? "var(--active-text)08" : "var(--bg-main)",
                    border: `1px solid ${isToday ? "var(--active-text)30" : "var(--border-color)"}`,
                  }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: isToday
                          ? "linear-gradient(135deg, #F59E0B, #EF4444)"
                          : "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
                      }}>
                      <HiOutlineFingerPrint className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      {/* date_heure isoformat depuis Python */}
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-titre)" }}>
                        {fmtDateTime(p?.date_heure)}
                        {isToday && (
                          <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full"
                            style={{ background: "#FEF3C7", color: "#92400E" }}>
                            Aujourd'hui
                          </span>
                        )}
                      </p>
                      {/* uid_rfid du Pointage (peut différer du uid_rfid Employe) */}
                      <p className="text-xs font-mono truncate" style={{ color: "var(--text-muted)" }}>
                        RFID badge : {p?.uid_rfid || "–"}
                      </p>
                    </div>
                  </div>
                  {/* points_gagnes : champ Pointage */}
                  <span className="text-xs font-bold px-3 py-1 rounded-full flex-shrink-0"
                    style={{ background: "#D1FAE5", color: "#065F46" }}>
                    +{p?.points_gagnes ?? 0} pts
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
      <div className="text-center px-6 py-4 rounded-2xl text-sm flex items-center justify-center gap-2"
        style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}>
        <FaUserTie size={13} />
        Espace Employé · Version{" "}
        <span className="font-semibold" style={{ color: "var(--text-normal)" }}>2.4.1</span>
        &nbsp;— Mise à jour :{" "}
        <span className="font-semibold" style={{ color: "var(--text-normal)" }}>15 mai 2026</span>
      </div>

      {/* Modals */}
      {showEdit && (
        <EditProfilModal profil={profil} onClose={() => setShowEdit(false)} onSaved={fetchData} />
      )}
      {showPwd && <PasswordModal onClose={() => setShowPwd(false)} />}
    </div>
  );
}
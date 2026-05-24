import { useEffect, useState } from "react";
import {
  getAllPointages,
  createPointage,
  updatePointage,
  deletePointage,
  getAllEchanges,
  createEchange,
  updateEchange,
  deleteEchange,
  getAllEmployes,
  getAllRecompenses,
} from "../../services/api";
import {
  HiOutlineRefresh, HiOutlinePlus, HiOutlineSearch, HiOutlineCalendar,
  HiOutlineUser, HiOutlineClock, HiOutlineXCircle,
  HiOutlinePencil, HiOutlineTrash,
  HiOutlineSwitchHorizontal,
  HiOutlineGift,
  HiOutlineFingerPrint,
} from "react-icons/hi";

// ── Helper : extraction sécurisée de tableau depuis réponse API ──
const safeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.data      && Array.isArray(data.data))      return data.data;
  if (data?.pointages && Array.isArray(data.pointages)) return data.pointages;
  if (data?.echanges  && Array.isArray(data.echanges))  return data.echanges;
  if (data?.results   && Array.isArray(data.results))   return data.results;
  if (data?.items     && Array.isArray(data.items))     return data.items;
  console.warn("⚠️ Données API inattendues :", data);
  return [];
};

// ── Badge statut ──────────────────────────────────────────────
function StatusBadge({ active, pending, text }) {
  const styles = pending
    ? { background: "#FEF3C7", color: "#92400E" }
    : active
      ? { background: "#D1FAE5", color: "#065F46" }
      : { background: "#F3F4F6", color: "var(--text-muted)" };
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={styles}>
      {text}
    </span>
  );
}

// ════════════════════════════════════════════════════════════
//  📋 COMPOSANTS POINTAGES
//  Champs backend : employe_id · uid_rfid · date_heure · points_gagnes
// ════════════════════════════════════════════════════════════

function PointageRow({ item, employees, onDelete, onEdit, expanded, onExpand }) {
  const emp = Array.isArray(employees) ? employees.find(e => e.id === item?.employe_id) : null;
  const date = item?.date_heure ? new Date(item.date_heure) : null;
  const fmtDate = (d) => d?.toLocaleDateString("fr-FR") || "–";
  const fmtTime = (d) => d?.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) || "–";

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "var(--bg-surface)",
        borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))" }}
          >
            <HiOutlineClock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
              {emp?.name || emp?.nom || "Employé inconnu"}
            </p>
            <p className="text-xs mt-0.5 flex items-center gap-2" style={{ color: "var(--text-normal)" }}>
              <HiOutlineCalendar className="w-3.5 h-3.5" />
              {date ? `${fmtDate(date)} · ${fmtTime(date)}` : "–"}
            </p>
            <p className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
              <HiOutlineFingerPrint className="w-3.5 h-3.5" />
              RFID : <span className="font-mono">{item?.uid_rfid || "–"}</span>
              {item?.points_gagnes ? ` · Points : +${item.points_gagnes}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge active text="Enregistré" />
          <button
            onClick={() => onExpand(item?.id)}
            className="text-xs px-3 py-1 rounded-lg border"
            style={{
              borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
              color: expanded ? "var(--active-text)" : "var(--text-normal)",
            }}
          >
            {expanded ? "Masquer" : "Détails"}
          </button>
          <button
            onClick={() => onEdit(item)}
            className="text-xs px-3 py-1 rounded-lg border flex items-center gap-1"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}
          >
            <HiOutlinePencil className="w-3.5 h-3.5" /> Modifier
          </button>
          <button
            onClick={() => onDelete(item?.id)}
            className="text-xs px-3 py-1 rounded-lg flex items-center gap-1"
            style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}
          >
            <HiOutlineTrash className="w-3.5 h-3.5" /> Supprimer
          </button>
        </div>
      </div>

      {expanded && (
        <div
          className="px-5 pb-5 pt-3 border-t grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-main)" }}
        >
          {[
            { l: "ID",           v: item?.id },
            { l: "Employé",      v: emp?.name || emp?.nom || "–" },
            { l: "Email",        v: emp?.email || "–" },
            { l: "UID RFID",     v: item?.uid_rfid || "–" },
            { l: "Date & heure", v: date ? date.toLocaleString("fr-FR") : "–" },
            { l: "Points gagnés",v: item?.points_gagnes ?? 0 },
          ].map(({ l, v }) => (
            <div key={l} className="px-3 py-2 rounded-xl"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{l}</span>
              <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PointageModal({ item, employees, onClose, onSaved, mode = "create" }) {
  const [form, setForm] = useState({
    employe_id:    item?.employe_id    || "",
    uid_rfid:      item?.uid_rfid      || "",
    date_heure:    item?.date_heure
      ? new Date(item.date_heure).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    points_gagnes: item?.points_gagnes ?? 0,
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const inputStyle = { borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" };
  const inputClass = "px-4 py-2.5 rounded-xl border text-sm outline-none w-full focus:border-indigo-400";

  const handleSave = async () => {
    setErr("");
    if (!form.employe_id)  return setErr("Employé requis.");
    if (!form.uid_rfid)    return setErr("UID RFID requis.");
    if (!form.date_heure)  return setErr("Date et heure requises.");
    try {
      setLoading(true);
      const payload = {
        employe_id:    Number(form.employe_id),
        uid_rfid:      form.uid_rfid,
        date_heure:    new Date(form.date_heure).toISOString(),
        points_gagnes: Number(form.points_gagnes),
      };
      if (mode === "edit" && item?.id) await updatePointage(item.id, payload);
      else await createPointage(payload);
      onSaved();
      onClose();
    } catch (e) {
      setErr(e.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.35)" }}>
      <div className="w-full max-w-lg rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}>
        <div className="flex justify-between items-center">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            {mode === "edit" ? "Modifier" : "Nouveau"} pointage
          </h2>
          <button onClick={onClose} style={{ color: "var(--text-muted)" }} className="text-lg">×</button>
        </div>

        {/* Employé */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--text-normal)" }}>
            <HiOutlineUser className="w-3.5 h-3.5" /> Employé *
          </label>
          <select value={form.employe_id}
            onChange={e => setForm({ ...form, employe_id: e.target.value })}
            className={inputClass} style={inputStyle} disabled={mode === "edit"}>
            <option value="">Sélectionner...</option>
            {Array.isArray(employees) && employees.filter(e => e.actif).map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.name || emp.nom} – {emp.email}
              </option>
            ))}
          </select>
        </div>

        {/* UID RFID */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--text-normal)" }}>
            <HiOutlineFingerPrint className="w-3.5 h-3.5" /> UID RFID *
          </label>
          <input type="text" placeholder="ex: A1B2C3D4"
            value={form.uid_rfid}
            onChange={e => setForm({ ...form, uid_rfid: e.target.value })}
            className={inputClass} style={inputStyle} />
        </div>

        {/* Date & heure + Points */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>Date & heure *</label>
            <input type="datetime-local" value={form.date_heure}
              onChange={e => setForm({ ...form, date_heure: e.target.value })}
              className={inputClass} style={inputStyle} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>Points gagnés</label>
            <input type="number" min="0" placeholder="0"
              value={form.points_gagnes}
              onChange={e => setForm({ ...form, points_gagnes: e.target.value })}
              className={inputClass} style={inputStyle} />
          </div>
        </div>

        {err && (
          <p className="text-sm px-4 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {err}
          </p>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-sm"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>Annuler</button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))" }}>
            {loading ? "..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  🔄 COMPOSANTS ÉCHANGES
//  Champs backend : employe_id · recompense_id · points_utilises · date_echange
// ════════════════════════════════════════════════════════════

function EchangeRow({ item, employees, rewards, onDelete, onEdit, expanded, onExpand }) {
  const emp    = Array.isArray(employees) ? employees.find(e => e.id === item?.employe_id)    : null;
  const reward = Array.isArray(rewards)   ? rewards.find(r   => r.id === item?.recompense_id) : null;
  const date   = item?.date_echange ? new Date(item.date_echange) : null;
  const fmtDate = (d) =>
    d?.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) || "–";

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "var(--bg-surface)",
        borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: "linear-gradient(135deg, #F59E0B, #EF4444)" }}>
            <HiOutlineSwitchHorizontal className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>
              {emp?.name || emp?.nom || "Employé inconnu"}
            </p>
            <p className="text-xs mt-0.5 flex items-center gap-2" style={{ color: "var(--text-normal)" }}>
              <HiOutlineGift className="w-3.5 h-3.5" /> {reward?.name || reward?.nom || "Récompense inconnue"}
              <span className="mx-1">·</span>
              <HiOutlineCalendar className="w-3.5 h-3.5" /> {fmtDate(date)}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Points utilisés :{" "}
              <span className="font-medium text-red-600">-{item?.points_utilises || 0}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge active text="Échangé" />
          <button onClick={() => onExpand(item?.id)} className="text-xs px-3 py-1 rounded-lg border"
            style={{
              borderColor: expanded ? "var(--active-text)" : "var(--border-color)",
              color: expanded ? "var(--active-text)" : "var(--text-normal)",
            }}>
            {expanded ? "Masquer" : "Détails"}
          </button>
          <button onClick={() => onEdit(item)} className="text-xs px-3 py-1 rounded-lg border flex items-center gap-1"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>
            <HiOutlinePencil className="w-3.5 h-3.5" /> Modifier
          </button>
          <button onClick={() => onDelete(item?.id)} className="text-xs px-3 py-1 rounded-lg flex items-center gap-1"
            style={{ background: "var(--logout-bg)", color: "var(--logout-text)" }}>
            <HiOutlineTrash className="w-3.5 h-3.5" /> Supprimer
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          style={{ borderColor: "var(--border-color)", background: "var(--bg-main)" }}>
          {[
            { l: "ID",              v: item?.id },
            { l: "Employé",         v: emp?.name || emp?.nom || "–" },
            { l: "Email",           v: emp?.email || "–" },
            { l: "Récompense",      v: reward?.name || reward?.nom || "–" },
            { l: "Description",     v: reward?.description || "–" },
            { l: "Points utilisés", v: `-${item?.points_utilises || 0}` },
            { l: "Date échange",    v: fmtDate(date) },
          ].map(({ l, v }) => (
            <div key={l} className="px-3 py-2 rounded-xl"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{l}</span>
              <p className="text-sm font-semibold" style={{ color: "var(--text-titre)" }}>{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EchangeModal({ item, employees, rewards, onClose, onSaved, mode = "create" }) {
  const [form, setForm] = useState({
    employe_id:    item?.employe_id    || "",
    recompense_id: item?.recompense_id || "",
    points_utilises: item?.points_utilises || 0,
    date_echange:  item?.date_echange
      ? new Date(item.date_echange).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const inputStyle = { borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" };
  const inputClass = "px-4 py-2.5 rounded-xl border text-sm outline-none w-full focus:border-indigo-400";

  // Auto-fill points_utilises quand on sélectionne une récompense
  useEffect(() => {
    if (form.recompense_id && Array.isArray(rewards)) {
      const r = rewards.find(x => String(x.id) === String(form.recompense_id));
      if (r?.cost || r?.points_requis) {
        setForm(f => ({ ...f, points_utilises: r.cost || r.points_requis }));
      }
    }
  }, [form.recompense_id, rewards]);

  const handleSave = async () => {
    setErr("");
    if (!form.employe_id)    return setErr("Employé requis.");
    if (!form.recompense_id) return setErr("Récompense requise.");
    if (Number(form.points_utilises) < 0) return setErr("Les points ne peuvent pas être négatifs.");
    try {
      setLoading(true);
      const payload = {
        employe_id:      Number(form.employe_id),
        recompense_id:   Number(form.recompense_id),
        points_utilises: Number(form.points_utilises),
        date_echange:    new Date(form.date_echange).toISOString(),
      };
      if (mode === "edit" && item?.id) await updateEchange(item.id, payload);
      else await createEchange(payload);
      onSaved();
      onClose();
    } catch (e) {
      setErr(e.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.35)" }}>
      <div className="w-full max-w-lg rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: "var(--bg-surface)", border: "2px solid var(--active-text)" }}>
        <div className="flex justify-between items-center">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-titre)" }}>
            {mode === "edit" ? "Modifier" : "Nouvel"} échange
          </h2>
          <button onClick={onClose} style={{ color: "var(--text-muted)" }} className="text-lg">×</button>
        </div>

        {/* Employé */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--text-normal)" }}>
            <HiOutlineUser className="w-3.5 h-3.5" /> Employé *
          </label>
          <select value={form.employe_id}
            onChange={e => setForm({ ...form, employe_id: e.target.value })}
            className={inputClass} style={inputStyle} disabled={mode === "edit"}>
            <option value="">Sélectionner...</option>
            {Array.isArray(employees) && employees.filter(e => e.actif).map(emp => (
              <option key={emp.id} value={emp.id}>
                {emp.name || emp.nom} – Solde : {emp.solde_points || 0} pts
              </option>
            ))}
          </select>
        </div>

        {/* Récompense */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--text-normal)" }}>
            <HiOutlineGift className="w-3.5 h-3.5" /> Récompense *
          </label>
          <select value={form.recompense_id}
            onChange={e => setForm({ ...form, recompense_id: e.target.value })}
            className={inputClass} style={inputStyle}>
            <option value="">Sélectionner...</option>
            {Array.isArray(rewards) && rewards.filter(r => r.actif).map(rwd => (
              <option key={rwd.id} value={rwd.id}>
                {rwd.name || rwd.nom} – {rwd.cost || rwd.points_requis || 0} pts
              </option>
            ))}
          </select>
        </div>

        {/* Points utilisés + Date */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>Points utilisés *</label>
            <input type="number" min="0" value={form.points_utilises}
              onChange={e => setForm({ ...form, points_utilises: e.target.value })}
              className={inputClass} style={inputStyle} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium" style={{ color: "var(--text-normal)" }}>Date échange</label>
            <input type="datetime-local" value={form.date_echange}
              onChange={e => setForm({ ...form, date_echange: e.target.value })}
              className={inputClass} style={inputStyle} />
          </div>
        </div>

        {err && (
          <p className="text-sm px-4 py-2 rounded-lg flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {err}
          </p>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border text-sm"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>Annuler</button>
          <button onClick={handleSave} disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #F59E0B, #EF4444)" }}>
            {loading ? "..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  🎛️ PAGE PRINCIPALE AVEC ONGLETS
// ════════════════════════════════════════════════════════════

export default function PointagesEchanges() {
  const [employees, setEmployees] = useState([]);
  const [rewards,   setRewards]   = useState([]);
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("pointages");

  // États Pointages
  const [pointages,      setPointages]      = useState([]);
  const [ptSearch,       setPtSearch]       = useState("");
  const [ptEmpFilter,    setPtEmpFilter]    = useState("all");
  const [ptDateFrom,     setPtDateFrom]     = useState("");
  const [ptDateTo,       setPtDateTo]       = useState("");
  const [ptError,        setPtError]        = useState("");
  const [ptShowForm,     setPtShowForm]     = useState(false);
  const [ptEditTarget,   setPtEditTarget]   = useState(null);
  const [ptExpandedId,   setPtExpandedId]   = useState(null);

  // États Échanges
  const [echanges,       setEchanges]       = useState([]);
  const [exSearch,       setExSearch]       = useState("");
  const [exEmpFilter,    setExEmpFilter]    = useState("all");
  const [exRwdFilter,    setExRwdFilter]    = useState("all");
  const [exDateFrom,     setExDateFrom]     = useState("");
  const [exDateTo,       setExDateTo]       = useState("");
  const [exError,        setExError]        = useState("");
  const [exShowForm,     setExShowForm]     = useState(false);
  const [exEditTarget,   setExEditTarget]   = useState(null);
  const [exExpandedId,   setExExpandedId]   = useState(null);

  // ── Fetch ────────────────────────────────────────────────
  const fetchSharedData = async () => {
    try {
      const [empsData, rwdsData] = await Promise.all([getAllEmployes(), getAllRecompenses()]);
      setEmployees(safeArray(empsData));
      setRewards(safeArray(rwdsData));
    } catch (e) { console.error("❌ fetchSharedData:", e); }
  };

  const fetchPointages = async () => {
    try {
      setPtError("");
      setPointages(safeArray(await getAllPointages()));
    } catch (e) {
      setPtError(e.message || "Erreur chargement pointages");
      setPointages([]);
    }
  };

  const fetchEchanges = async () => {
    try {
      setExError("");
      setEchanges(safeArray(await getAllEchanges()));
    } catch (e) {
      setExError(e.message || "Erreur chargement échanges");
      setEchanges([]);
    }
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setGlobalError("");
      await Promise.all([fetchSharedData(), fetchPointages(), fetchEchanges()]);
    } catch { setGlobalError("Erreur de rafraîchissement"); }
    finally  { setLoading(false); }
  };

  useEffect(() => {
    handleRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Guards
  const safePt  = Array.isArray(pointages) ? pointages : [];
  const safeEx  = Array.isArray(echanges)  ? echanges  : [];
  const safeEmp = Array.isArray(employees) ? employees : [];
  const safeRwd = Array.isArray(rewards)   ? rewards   : [];

  // ── Filtrage Pointages ────────────────────────────────────
  const filteredPt = safePt.filter(p => {
    const emp = safeEmp.find(e => e.id === p?.employe_id);
    const q   = ptSearch.toLowerCase();
    const matchSearch = !ptSearch
      || (emp?.name || emp?.nom || "").toLowerCase().includes(q)
      || (emp?.email || "").toLowerCase().includes(q)
      || (p?.uid_rfid || "").toLowerCase().includes(q);
    const matchEmp  = ptEmpFilter === "all" || String(p?.employe_id) === String(ptEmpFilter);
    const d = p?.date_heure ? new Date(p.date_heure) : null;
    const matchDate = (!ptDateFrom || (d && d >= new Date(ptDateFrom)))
                   && (!ptDateTo   || (d && d <= new Date(ptDateTo + "T23:59")));
    return matchSearch && matchEmp && matchDate;
  });

  // ── Filtrage Échanges ─────────────────────────────────────
  const filteredEx = safeEx.filter(e => {
    const emp = safeEmp.find(x => x.id === e?.employe_id);
    const rwd = safeRwd.find(x => x.id === e?.recompense_id);
    const q   = exSearch.toLowerCase();
    const matchSearch = !exSearch
      || (emp?.name || emp?.nom || "").toLowerCase().includes(q)
      || (rwd?.name || rwd?.nom || "").toLowerCase().includes(q);
    const matchEmp = exEmpFilter === "all" || String(e?.employe_id)    === String(exEmpFilter);
    const matchRwd = exRwdFilter === "all" || String(e?.recompense_id) === String(exRwdFilter);
    const d = e?.date_echange ? new Date(e.date_echange) : null;
    const matchDate = (!exDateFrom || (d && d >= new Date(exDateFrom)))
                   && (!exDateTo   || (d && d <= new Date(exDateTo + "T23:59")));
    return matchSearch && matchEmp && matchRwd && matchDate;
  });

  // ── Actions ───────────────────────────────────────────────
  const handlePtDelete = async (id) => {
    if (!window.confirm("Supprimer ce pointage ?")) return;
    try { await deletePointage(id); fetchPointages(); }
    catch { setPtError("Erreur suppression"); }
  };
  const handlePtExpand = (id) => setPtExpandedId(prev => prev === id ? null : id);

  const handleExDelete = async (id) => {
    if (!window.confirm("Supprimer cet échange ?")) return;
    try { await deleteEchange(id); fetchEchanges(); }
    catch { setExError("Erreur suppression"); }
  };
  const handleExExpand = (id) => setExExpandedId(prev => prev === id ? null : id);

  // Employés / récompenses uniques pour filtres
  const ptUniqueEmps = [...new Set(safePt.map(p => p?.employe_id).filter(Boolean))]
    .map(id => safeEmp.find(e => e.id === id)).filter(Boolean);
  const exUniqueEmps = [...new Set(safeEx.map(e => e?.employe_id).filter(Boolean))]
    .map(id => safeEmp.find(x => x.id === id)).filter(Boolean);
  const exUniqueRwds = [...new Set(safeEx.map(e => e?.recompense_id).filter(Boolean))]
    .map(id => safeRwd.find(x => x.id === id)).filter(Boolean);

  // Stats
  const ptStats = {
    total:  safePt.length,
    points: safePt.reduce((s, p) => s + (p?.points_gagnes || 0), 0),
    today:  safePt.filter(p => {
      const d = p?.date_heure ? new Date(p.date_heure) : null;
      return d && d.toDateString() === new Date().toDateString();
    }).length,
  };
  const exStats = {
    total:  safeEx.length,
    points: safeEx.reduce((s, e) => s + (e?.points_utilises || 0), 0),
    today:  safeEx.filter(e => {
      const d = e?.date_echange ? new Date(e.date_echange) : null;
      return d && d.toDateString() === new Date().toDateString();
    }).length,
  };

  const fieldStyle = { borderColor: "var(--border-color)", background: "var(--bg-main)", color: "var(--text-titre)" };

  // ── Rendu Onglet Pointages ────────────────────────────────
  const renderPointagesTab = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 rounded-2xl flex-wrap gap-4"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>Gestion des pointages</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            Suivi des présences RFID et points attribués
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleRefresh} className="px-4 py-2.5 rounded-xl border text-sm flex items-center gap-1.5"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>
            <HiOutlineRefresh className="w-4 h-4" /> Actualiser
          </button>
          <button onClick={() => setPtShowForm(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))" }}>
            <HiOutlinePlus className="w-4 h-4" /> Nouveau pointage
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-2xl p-4 grid grid-cols-2 md:grid-cols-5 gap-3"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div className="md:col-span-2 relative">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "var(--text-muted)" }} />
          <input type="text" placeholder="Rechercher nom, email, UID RFID..."
            value={ptSearch} onChange={e => setPtSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border text-sm w-full" style={fieldStyle} />
        </div>
        <select value={ptEmpFilter} onChange={e => setPtEmpFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle}>
          <option value="all">Tous employés</option>
          {ptUniqueEmps.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name || emp.nom}</option>
          ))}
        </select>
        <input type="date" value={ptDateFrom} onChange={e => setPtDateFrom(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle}
          title="Date début" />
        <input type="date" value={ptDateTo} onChange={e => setPtDateTo(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle}
          title="Date fin" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { l: "Total",         v: ptStats.total,  c: "var(--text-titre)" },
          { l: "Aujourd'hui",   v: ptStats.today,  c: "#92400E" },
          { l: "Points gagnés", v: ptStats.points, c: "var(--active-text)" },
        ].map(s => (
          <div key={s.l} className="px-4 py-3 rounded-xl text-center"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
            <p className="text-2xl font-bold" style={{ color: s.c }}>{s.v}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.l}</p>
          </div>
        ))}
      </div>

      {/* Liste */}
      <div className="flex flex-col gap-3 min-h-[200px]">
        {loading ? (
          <div className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
            Chargement...
          </div>
        ) : ptError ? (
          <div className="rounded-2xl px-4 py-3 text-sm flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {ptError}
            <button className="ml-auto font-bold" onClick={() => setPtError("")}>×</button>
          </div>
        ) : filteredPt.length === 0 ? (
          <div className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
            Aucun pointage trouvé.
          </div>
        ) : (
          filteredPt.map(ptg => (
            <PointageRow key={ptg?.id ?? Math.random()} item={ptg} employees={safeEmp}
              onDelete={handlePtDelete} onEdit={setPtEditTarget}
              expanded={ptExpandedId === ptg?.id} onExpand={handlePtExpand} />
          ))
        )}
      </div>

      {ptShowForm && (
        <PointageModal employees={safeEmp.filter(e => e.actif)}
          onClose={() => setPtShowForm(false)} onSaved={fetchPointages} mode="create" />
      )}
      {ptEditTarget && (
        <PointageModal item={ptEditTarget} employees={safeEmp}
          onClose={() => setPtEditTarget(null)} onSaved={fetchPointages} mode="edit" />
      )}
    </>
  );

  // ── Rendu Onglet Échanges ─────────────────────────────────
  const renderEchangesTab = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 rounded-2xl flex-wrap gap-4"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-titre)" }}>Historique des échanges</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-normal)" }}>
            Suivi des récompenses échangées contre des points
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleRefresh} className="px-4 py-2.5 rounded-xl border text-sm flex items-center gap-1.5"
            style={{ borderColor: "var(--border-color)", color: "var(--text-normal)" }}>
            <HiOutlineRefresh className="w-4 h-4" /> Actualiser
          </button>
          <button onClick={() => setExShowForm(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: "linear-gradient(135deg, #F59E0B, #EF4444)" }}>
            <HiOutlinePlus className="w-4 h-4" /> Nouvel échange
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-2xl p-4 grid grid-cols-2 md:grid-cols-5 gap-3"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <div className="md:col-span-1 relative">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "var(--text-muted)" }} />
          <input type="text" placeholder="Rechercher..."
            value={exSearch} onChange={e => setExSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl border text-sm w-full" style={fieldStyle} />
        </div>
        <select value={exEmpFilter} onChange={e => setExEmpFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle}>
          <option value="all">Tous employés</option>
          {exUniqueEmps.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name || emp.nom}</option>
          ))}
        </select>
        <select value={exRwdFilter} onChange={e => setExRwdFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle}>
          <option value="all">Toutes récompenses</option>
          {exUniqueRwds.map(rwd => (
            <option key={rwd.id} value={rwd.id}>{rwd.name || rwd.nom}</option>
          ))}
        </select>
        <input type="date" value={exDateFrom} onChange={e => setExDateFrom(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle} title="Date début" />
        <input type="date" value={exDateTo} onChange={e => setExDateTo(e.target.value)}
          className="px-3 py-2.5 rounded-xl border text-sm" style={fieldStyle} title="Date fin" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { l: "Total",            v: exStats.total,  c: "var(--text-titre)" },
          { l: "Aujourd'hui",      v: exStats.today,  c: "#92400E" },
          { l: "Points utilisés",  v: exStats.points, c: "#EF4444" },
        ].map(s => (
          <div key={s.l} className="px-4 py-3 rounded-xl text-center"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
            <p className="text-2xl font-bold" style={{ color: s.c }}>{s.v}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.l}</p>
          </div>
        ))}
      </div>

      {/* Liste */}
      <div className="flex flex-col gap-3 min-h-[200px]">
        {loading ? (
          <div className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
            Chargement...
          </div>
        ) : exError ? (
          <div className="rounded-2xl px-4 py-3 text-sm flex items-center gap-2"
            style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}>
            <HiOutlineXCircle className="w-4 h-4" /> {exError}
            <button className="ml-auto font-bold" onClick={() => setExError("")}>×</button>
          </div>
        ) : filteredEx.length === 0 ? (
          <div className="rounded-2xl p-10 text-center text-sm"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
            Aucun échange trouvé.
          </div>
        ) : (
          filteredEx.map(exc => (
            <EchangeRow key={exc?.id ?? Math.random()} item={exc} employees={safeEmp} rewards={safeRwd}
              onDelete={handleExDelete} onEdit={setExEditTarget}
              expanded={exExpandedId === exc?.id} onExpand={handleExExpand} />
          ))
        )}
      </div>

      {exShowForm && (
        <EchangeModal employees={safeEmp.filter(e => e.actif)} rewards={safeRwd.filter(r => r.actif)}
          onClose={() => setExShowForm(false)} onSaved={fetchEchanges} mode="create" />
      )}
      {exEditTarget && (
        <EchangeModal item={exEditTarget} employees={safeEmp} rewards={safeRwd}
          onClose={() => setExEditTarget(null)} onSaved={fetchEchanges} mode="edit" />
      )}
    </>
  );

  // ── Rendu Principal ───────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto">

      {/* Onglets */}
      <div className="flex gap-2 p-1 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-color)" }}>
        <button onClick={() => setActiveTab("pointages")}
          className="flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={{
            background: activeTab === "pointages"
              ? "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))"
              : "transparent",
            color:  activeTab === "pointages" ? "white" : "var(--text-normal)",
            border: activeTab === "pointages" ? "none" : "1px solid var(--border-color)",
          }}>
          <HiOutlineClock className="w-4 h-4" /> Pointages
        </button>
        <button onClick={() => setActiveTab("echanges")}
          className="flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={{
            background: activeTab === "echanges"
              ? "linear-gradient(135deg, #F59E0B, #EF4444)"
              : "transparent",
            color:  activeTab === "echanges" ? "white" : "var(--text-normal)",
            border: activeTab === "echanges" ? "none" : "1px solid var(--border-color)",
          }}>
          <HiOutlineSwitchHorizontal className="w-4 h-4" /> Échanges
        </button>
      </div>

      {activeTab === "pointages" ? renderPointagesTab() : renderEchangesTab()}

      {/* Toast erreur global */}
      {globalError && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl text-sm font-medium shadow-lg z-50 flex items-center gap-2"
          style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid #FECACA" }}>
          <HiOutlineXCircle className="w-4 h-4" /> {globalError}
          <button className="ml-4 font-bold" onClick={() => setGlobalError("")}>×</button>
        </div>
      )}
    </div>
  );
}
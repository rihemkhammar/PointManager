import { useEffect, useState } from "react";
import { getProfil, updateProfil, updatePassword } from "../services/api";
import {
  FaUserAlt,
  FaLock,
  FaCog,
  FaCrown,
  FaIdCard,
  FaCalendarAlt,
  FaSignInAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaEdit,
  FaTimes,
  FaSave,
  FaKey,
  FaSyncAlt,
  FaExclamationTriangle,

  
} from "react-icons/fa";

/* ─── Icone avec dégradé bleu→vert ─── */
function GradientIcon({ Icon, size = 20, id }) {
  const gradId = `grad-${id}`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <Icon
        style={{ fill: `url(#${gradId})` }}
        size={size}
        color={`url(#${gradId})`}
      />
    </svg>
  );
}

function GradIconInline({ Icon, size = 18, uid }) {
  const gid = `gi-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      style={{ display: "inline-block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <foreignObject width="20" height="20">
        <Icon color={`url(#${gid})`} size={size} />
      </foreignObject>
    </svg>
  );
}

/* Helper simplifié : rendu inline avec gradient via SVG linearGradient trick */
function IconGrad({ icon: Icon, size = 18, uid = "x" }) {
  const id = `g${uid}${size}`;
  return (
    <span style={{ display: "inline-flex", alignItems: "center" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
      </svg>
      <Icon size={size} style={{ fill: `url(#${id})`, stroke: "none" }} />
    </span>
  );
}

/* ─── Composant : Carte de section ─── */
function SectionCard({ title, iconComponent, children, className = "" }) {
  return (
    <div
      className={`rounded-3xl p-6 lg:p-8 shadow-sm ${className}`}
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-color)",
      }}
    >
      <h2
        className="text-xl lg:text-2xl font-bold flex items-center gap-3 mb-6"
        style={{ color: "var(--text-titre)" }}
      >
        {iconComponent}
        {title}
      </h2>
      {children}
    </div>
  );
}

/* ─── Composant : Champ de formulaire ─── */
function FormField({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  placeholder = "",
}) {
  return (
    <div className="space-y-2">
      <label
        className="text-sm font-semibold block"
        style={{ color: "var(--text-normal)" }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full px-5 py-4 rounded-xl border-2 text-base outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          borderColor: "var(--border-color)",
          background: disabled ? "var(--bg-main)" : "var(--bg-surface)",
          color: "var(--text-titre)",
        }}
      />
    </div>
  );
}

/* ─── SVG gradient defs globaux ─── */
function GlobalGradientDefs() {
  return (
    <svg width={0} height={0} style={{ position: "fixed", top: -9999 }}>
      <defs>
        <linearGradient id="blugreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const GI = ({ icon: Icon, size = 18 }) => (
  <Icon size={size} style={{ fill: "url(#blugreen)" }} />
);

/* ─── Page principale ─── */
export default function Profil() {
  const [profil, setProfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const role = localStorage.getItem("role");

  /* ── Chargement du profil ── */
 const fetchProfil = async () => {
  try {
    setError("");
    setLoading(true);

    const data = await getProfil();

    setProfil(data.profil);        
    setFormData(data.profil);      
  } catch (err) {
    setError(err?.message || "Impossible de charger le profil.");
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    fetchProfil();
  }, []);

  /* ── Sauvegarde du profil ── */
  const handleSave = async () => {
    try {
      setError("");
      await updateProfil(formData);
      setIsEditing(false);
      setSuccess("Profil mis a jour avec succes.");
      fetchProfil();
      setTimeout(() => setSuccess(""), 3500);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Erreur lors de la mise a jour."
      );
    }
  };

  /* ── Changement de mot de passe ── */
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError("Le mot de passe doit contenir au moins 6 caracteres.");
      return;
    }

    try {
      setPasswordLoading(true);
      await updatePassword(passwordData.oldPassword, passwordData.newPassword);
      setSuccess("Mot de passe modifie avec succes.");
      setShowPasswordForm(false);
      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setTimeout(() => setSuccess(""), 3500);
    } catch (err) {
      setPasswordError(
        err?.response?.data?.message ||
          "Erreur lors du changement de mot de passe."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  /* ── Formatage de date ── */
  const formatDate = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "—";

  /* ── Initiales avatar ── */
  const getInitials = (name) =>
    name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

const getRoleBadge = () => {
  if (role === "admin")
    return {
      text: "Administrateur",
      subText: profil ? `${profil.fullName || profil.nom} • ${profil.email}` : "",
      bg: "#EEF2FF",
      color: "#6366F1",
      icon: <FaCrown size={15} color="#6366F1" />,
    };

  return {
    text: "Employe",
    bg: "#D1FAE5",
    color: "#065F46",
    icon: <FaUserAlt size={13} color="#065F46" />,
  };
};
  const roleBadge = getRoleBadge();

  /* ── Rendu : Loading ── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlobalGradientDefs />
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-14 h-14 rounded-full border-4 border-t-transparent animate-spin"
            style={{
              borderColor: "var(--border-color)",
              borderTopColor: "var(--gradient-start)",
            }}
          />
          <p
            className="text-lg font-medium"
            style={{ color: "var(--text-normal)" }}
          >
            Chargement de votre profil...
          </p>
        </div>
      </div>
    );
  }

  /* ── Rendu : Erreur fatale ── */
  if (error && !profil) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlobalGradientDefs />
        <div
          className="px-8 py-6 rounded-2xl text-center max-w-md"
          style={{
            background: "var(--error-bg)",
            color: "var(--error-text)",
            border: "1px solid #FECACA",
          }}
        >
          <div className="flex justify-center mb-3">
            <FaExclamationTriangle size={42} color="#EF4444" />
          </div>
          <p className="text-lg font-semibold">{error}</p>
          <button
            onClick={fetchProfil}
            className="mt-4 px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2"
            style={{
              background:
                "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            }}
          >
            <FaSyncAlt size={14} />
            Reessayer
          </button>
        </div>
      </div>
    );
  }

  /* ── Rendu principal ── */
  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto px-4 py-6">
      <GlobalGradientDefs />

      {/* ═════ EN-TETE PROFIL ═════ */}
      <div
        className="flex flex-col lg:flex-row items-center lg:items-start gap-6 px-8 py-8 rounded-3xl shadow-sm"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
        }}
      >
        {/* Avatar */}
        <div
          className="w-28 h-28 lg:w-32 lg:h-32 rounded-2xl flex items-center justify-center text-3xl lg:text-4xl font-extrabold shadow-lg"
          style={{
            background:
              "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
            color: "white",
          }}
        >
          {getInitials(profil?.fullName || profil?.nom)}
        </div>

        {/* Infos */}
        <div className="flex-1 text-center lg:text-left space-y-3">
          <h1
            className="text-3xl lg:text-4xl font-extrabold tracking-tight"
            style={{ color: "var(--text-titre)" }}
          >
            {profil?.fullName || profil?.nom}
          </h1>

          <p className="text-xl" style={{ color: "var(--text-normal)" }}>
            {profil?.email}
          </p>
<div
  className="inline-flex flex-col px-5 py-2 rounded-xl text-base font-semibold"
  style={{ background: roleBadge.bg, color: roleBadge.color }}
>
  <div className="flex items-center gap-2">
    {roleBadge.icon}
    {roleBadge.text}
  </div>

  {roleBadge.subText && (
    <div className="text-xs font-normal opacity-80 mt-1">
      {roleBadge.subText}
    </div>
  )}
</div>

          {profil?.badgeUID && (
            <p
              className="text-base flex items-center gap-2"
              style={{ color: "var(--text-muted)" }}
            >
              <GI icon={FaIdCard} size={16} />
              Badge :{" "}
              <span
                className="font-mono font-medium"
                style={{ color: "var(--text-titre)" }}
              >
                {profil.badgeUID}
              </span>
            </p>
          )}
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-3 flex-shrink-0">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-6 py-3 rounded-xl text-base font-semibold text-white transition-all hover:opacity-95 hover:shadow-lg inline-flex items-center gap-2"
              style={{
                background:
                  "linear-gradient(135deg, var(--gradient-start), var(--gradient-end))",
              }}
            >
              <FaEdit size={15} />
              Modifier le profil
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setFormData(profil);
                  setError("");
                }}
                className="px-6 py-3 rounded-xl text-base font-semibold border-2 transition-colors inline-flex items-center gap-2"
                style={{
                  borderColor: "var(--border-color)",
                  color: "var(--text-normal)",
                  background: "var(--bg-surface)",
                }}
              >
                <FaTimes size={14} />
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-3 rounded-xl text-base font-semibold text-white transition-all hover:opacity-95 inline-flex items-center gap-2"
                style={{
                  background: "linear-gradient(135deg, #10B981, #059669)",
                }}
              >
                <FaSave size={15} />
                Enregistrer
              </button>
            </>
          )}
        </div>
      </div>

      {/* ═════ TOASTS ═════ */}
      {success && (
        <div
          className="fixed top-6 right-6 px-6 py-4 rounded-2xl text-base font-semibold shadow-2xl z-50 flex items-center gap-3"
          style={{
            background: "#D1FAE5",
            color: "#065F46",
            border: "2px solid #A7F3D0",
          }}
        >
          <FaCheckCircle size={18} color="#10B981" />
          {success}
        </div>
      )}
      {error && profil && (
        <div
          className="px-6 py-4 rounded-2xl text-base font-semibold flex items-center gap-3"
          style={{
            background: "var(--error-bg)",
            color: "var(--error-text)",
            border: "1px solid #FECACA",
          }}
        >
          <FaTimesCircle size={18} color="#EF4444" />
          {error}
        </div>
      )}

      {/* ═════ GRILLE ═════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Informations personnelles ── */}
        <SectionCard
          title="Informations personnelles"
          iconComponent={<GI icon={FaUserAlt} size={20} />}
        >
          <div className="space-y-5">
            <FormField
              label="Nom complet"
              value={formData.fullName || formData.nom || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fullName: e.target.value,
                  nom: e.target.value,
                })
              }
              disabled={!isEditing}
              placeholder="Votre nom"
            />
            <FormField
              label="Adresse email"
              value={formData.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              disabled={!isEditing}
              placeholder="votre@email.com"
              type="email"
            />
            {formData.badgeUID !== undefined && (
              <FormField
                label="UID Badge RFID"
                value={formData.badgeUID || ""}
                onChange={(e) =>
                  setFormData({ ...formData, badgeUID: e.target.value })
                }
                disabled={!isEditing}
                placeholder="ABC123XYZ"
              />
            )}
            <div className="pt-2">
              <label
                className="text-sm font-semibold flex items-center gap-2 mb-2"
                style={{ color: "var(--text-normal)" }}
              >
                <GI icon={FaCalendarAlt} size={14} />
                Date d inscription
              </label>
              <p
                className="px-5 py-4 rounded-xl text-base font-medium"
                style={{
                  background: "var(--bg-main)",
                  color: "var(--text-titre)",
                }}
              >
                {formatDate(profil?.date_creation || profil?.createdAt)}
              </p>
            </div>
          </div>
        </SectionCard>

        {/* ── Statut du compte ── */}
        <SectionCard
          title="Statut du compte"
          iconComponent={<GI icon={FaLock} size={20} />}
        >
          <div className="space-y-6">
            <div
              className="flex items-center justify-between p-5 rounded-2xl"
              style={{ background: "var(--bg-main)" }}
            >
              <div>
                <p
                  className="text-sm font-medium"
                  style={{ color: "var(--text-normal)" }}
                >
                  Etat du compte
                </p>
                <p
                  className="text-lg font-bold mt-1 flex items-center gap-2"
                  style={{ color: "var(--text-titre)" }}
                >
                  {profil?.isActive !== undefined ? (
                    profil.isActive ? (
                      <>
                        <FaCheckCircle size={16} color="#10B981" />
                        Actif
                      </>
                    ) : (
                      <>
                        <FaTimesCircle size={16} color="#EF4444" />
                        Inactif
                      </>
                    )
                  ) : (
                    "—"
                  )}
                </p>
              </div>
              <span
                className="px-4 py-2 rounded-xl text-sm font-semibold"
                style={
                  profil?.isActive
                    ? { background: "#D1FAE5", color: "#065F46" }
                    : { background: "#F3F4F6", color: "var(--text-muted)" }
                }
              >
                {profil?.isActive ? "En ligne" : "Suspendu"}
              </span>
            </div>

            <div
              className="p-5 rounded-2xl"
              style={{ background: "var(--bg-main)" }}
            >
              <p
                className="text-sm font-medium mb-3 flex items-center gap-2"
                style={{ color: "var(--text-normal)" }}
              >
                <GI icon={FaSignInAlt} size={14} />
                Derniere connexion
              </p>
              <p
                className="text-base"
                style={{ color: "var(--text-titre)" }}
              >
                {formatDate(
                  profil?.lastLogin || profil?.derniere_connexion
                ) || "Jamais connecte"}
              </p>
            </div>

            {/* Bouton changement mot de passe */}
            <button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="w-full py-4 rounded-xl text-base font-semibold border-2 transition-colors flex items-center justify-center gap-2"
              style={{
                borderColor: "var(--active-text)",
                color: "var(--active-text)",
                background: "var(--active-bg)",
              }}
            >
              <FaKey size={15} style={{ fill: "url(#blugreen)" }} />
              {showPasswordForm ? "Annuler" : "Changer le mot de passe"}
            </button>

            {/* Formulaire mot de passe */}
            {showPasswordForm && (
              <form onSubmit={handlePasswordChange} className="space-y-4 pt-2">
                <FormField
                  label="Mot de passe actuel"
                  type="password"
                  value={passwordData.oldPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      oldPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                />
                <FormField
                  label="Nouveau mot de passe"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder="Minimum 6 caracteres"
                />
                <FormField
                  label="Confirmer le nouveau mot de passe"
                  type="password"
                  value={passwordData.confirmNewPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmNewPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                />
                {passwordError && (
                  <p
                    className="text-sm px-4 py-3 rounded-xl flex items-center gap-2"
                    style={{
                      background: "var(--error-bg)",
                      color: "var(--error-text)",
                    }}
                  >
                    <FaExclamationTriangle size={14} color="#EF4444" />
                    {passwordError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full py-4 rounded-xl text-base font-semibold text-white transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{
                    background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                  }}
                >
                  <FaLock size={15} />
                  {passwordLoading
                    ? "Modification en cours..."
                    : "Mettre a jour le mot de passe"}
                </button>
              </form>
            )}
          </div>
        </SectionCard>

        
      </div>

      
    </div>
  );
}
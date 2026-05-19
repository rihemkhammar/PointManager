import {  useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin, loginEmploye, sendMotPasseOublie } from '../services/api';
import { FaEye, FaEyeSlash, FaUser,FaUserShield,FaSpinner,FaCheckCircle } from "react-icons/fa";
import { MdError } from "react-icons/md";

function Login() {
  const [email, setEmail]                     = useState('');
  const [password, setPassword]               = useState('');
  const [role, setRole]                       = useState('admin');
  const [error, setError]                     = useState('');
  const [success, setSuccess]                 = useState('');
  const [loading, setLoading]                 = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail]         = useState('');
  const [forgotLoading, setForgotLoading]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  
  
 

  // ── Connexion ──
  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setSuccess('');
  setLoading(true);

  try {
    const data =
      role === 'admin'
        ? await loginAdmin({ email, password })
        : await loginEmploye({ email, password });

    // ❌ enlever localStorage ici (déjà fait dans api.js)

    if (data.role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/employe', { replace: true });
    }

  } catch (err) {
    setError(err.message || 'Erreur de connexion. Vérifiez vos identifiants.');
  } finally {
    setLoading(false);
  }
};

  // ── Mot de passe oublié ──
 const handleForgotSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setSuccess('');
  setForgotLoading(true);

  try {
    await sendMotPasseOublie({ email: forgotEmail });

    setSuccess("Demande envoyée. L'administrateur traitera votre demande.");

    setShowForgotModal(false);
    setForgotEmail('');

  } catch (err) {
    setError(err.message || "Erreur lors de l'envoi de la demande.");
  } finally {
    setForgotLoading(false);
  }
};

 

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] p-4 font-sans">

      {/* ── Carte principale ── */}
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-xl border border-[var(--border-color)] overflow-hidden">

        <div className="p-6 pb-0 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--active-bg)] text-[var(--active-text)] mb-4">
            <span className="text-4xl font-extrabold leading-none">P</span>
          </div>
          <h2 className="text-2xl font-semibold text-[var(--text-titre)]">Connexion Pointiva</h2>
          <p className="text-sm text-[var(--text-normal)] mt-1">Accédez à votre espace de travail</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm border"
              style={{ background: 'var(--error-bg)', color: 'var(--error-text)', borderColor: '#FECACA' }}
              role="alert">
              <MdError className="w-4 h-4 flex-shrink-0 text-[var(--error-text)]" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 px-4 py-3 rounded-lg text-sm" role="status">
             <FaCheckCircle className="w-4 h-4 flex-shrink-0 text-[var(--success-text)]" />
              {success}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[var(--text-normal)] mb-1.5">Email</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="nom@exemple.com"
              className="w-full px-4 py-3 bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg
                         focus:ring-2 focus:ring-[var(--active-text)]/50 focus:border-[var(--active-text)]
                         text-[var(--text-titre)] placeholder-[var(--text-muted)] transition-all outline-none" />
          </div>

          <div className="relative">
  <label htmlFor="password" className="block text-sm font-medium text-[var(--text-normal)] mb-1.5">
    Mot de passe
  </label>
  
  <div className="relative">
    <input 
      id="password" 
      type={showPassword ? "text" : "password"} 
      value={password} 
      onChange={e => setPassword(e.target.value)}
      required 
      placeholder="••••••••"
      className="w-full px-4 py-3 pr-10 bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg
                 focus:ring-2 focus:ring-[var(--active-text)]/50 focus:border-[var(--active-text)]
                 text-[var(--text-titre)] placeholder-[var(--text-muted)] transition-all outline-none" 
    />
    <button 
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-titre)] transition-colors rounded-md hover:bg-[var(--bg-main)] focus:outline-none focus:ring-2 focus:ring-[var(--active-text)]/30"
      aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      tabIndex={-1}
    >
      {showPassword ? (
        // 👁️ Eye OFF (mot de passe visible)
          <FaEyeSlash className="w-4 h-4 text-[var(--text-muted)]" />

      ) : (
        // 👁️ Eye ON (mot de passe masqué)
          <FaEye className="w-4 h-4 text-[var(--text-muted)]" />

        
      )}
    </button>
  </div>
</div>

          <div>
  <label className="block text-sm font-medium mb-1.5 text-[var(--text-normal)]">
    Profil
  </label>

  <div className="grid grid-cols-2 gap-2">
    
    <button
      type="button"
      onClick={() => setRole("admin")}
      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition
        ${role === "admin"
          ? "bg-[var(--active-bg)] text-[var(--active-text)] border-[var(--active-text)]"
          : "bg-[var(--bg-main)] text-[var(--text-normal)] border-[var(--border-color)]"
        }`}
    >
      <FaUserShield />
      Admin
    </button>

    <button
      type="button"
      onClick={() => setRole("employe")}
      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition
        ${role === "employe"
          ? "bg-[var(--active-bg)] text-[var(--active-text)] border-[var(--active-text)]"
          : "bg-[var(--bg-main)] text-[var(--text-normal)] border-[var(--border-color)]"
        }`}
    >
      <FaUser />
      Employé
    </button>

  </div>
</div>

          <button type="submit" disabled={loading}
            className="w-full py-3 px-4 text-white font-medium rounded-lg shadow-md
                       hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5
                       disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none
                       flex items-center justify-center gap-2 transition-all"
            style={{ background: 'linear-gradient(to right, var(--gradient-start), var(--gradient-end))' }}>
            {loading ? (
             <FaSpinner className="h-5 w-5 text-white animate-spin" />
            ) : 'Se connecter'}
          </button>

          <button type="button"
            onClick={() => { setError(''); setSuccess(''); setForgotEmail(email); setShowForgotModal(true); }}
            className="w-full text-center text-sm font-medium hover:underline transition-colors py-1"
            style={{ color: 'var(--active-text)' }}>
            Mot de passe oublié ?
          </button>
        </form>
      </div>

      {/* ── MODAL : Mot de passe oublié ── */}
      {showForgotModal && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(99,102,241,0.15)' }}
          onClick={() => !forgotLoading && setShowForgotModal(false)}>
          <div className="bg-[var(--bg-surface)] rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-[var(--border-color)]"
            onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-[var(--text-titre)] mb-1 text-center">Récupération du compte</h3>
            <p className="text-sm text-[var(--text-normal)] text-center mb-4">
              Entrez votre email — un administrateur traitera votre demande.
            </p>
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                required placeholder="Votre email"
                className="w-full px-4 py-3 bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg
                           focus:ring-2 focus:ring-[var(--active-text)]/50 focus:border-[var(--active-text)]
                           text-[var(--text-titre)] outline-none" />
              {error && (
                <p className="text-sm px-3 py-2 rounded-lg" style={{ background: 'var(--error-bg)', color: 'var(--error-text)' }}>
                  {error}
                </p>
              )}
              <div className="flex gap-3">
                <button type="button" onClick={() => { setShowForgotModal(false); setError(''); }}
                  disabled={forgotLoading}
                  className="flex-1 py-2.5 border border-[var(--border-color)] rounded-lg
                             text-[var(--text-normal)] hover:bg-[var(--bg-main)] transition-colors disabled:opacity-50">
                  Annuler
                </button>
                <button type="submit" disabled={forgotLoading}
                  className="flex-1 py-2.5 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-70"
                  style={{ background: 'linear-gradient(to right, var(--gradient-start), var(--gradient-end))' }}>
                  {forgotLoading ? 'Envoi...' : 'Envoyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
    </div>
  );
}

export default Login;
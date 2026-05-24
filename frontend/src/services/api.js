// api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || "Erreur serveur";
    return Promise.reject(new Error(message));
  }
);

// LOGIN ADMIN
export const loginAdmin = async (data) => {
  const res = await api.post("/auth/login/admin", data);

  localStorage.setItem("token", res.data.access_token);
  localStorage.setItem("role", res.data.role);

  const userId = res.data.user.id;

  // 🔥 log ID
  console.log("Admin ID:", userId);

  localStorage.setItem("userId", userId);
  localStorage.setItem("user", JSON.stringify(res.data.user));

  return res.data;
};

// LOGIN EMPLOYE
export const loginEmploye = async (data) => {
  const res = await api.post("/auth/login/employe", data);

  localStorage.setItem("token", res.data.access_token);
  localStorage.setItem("role", res.data.role);

  const userId = res.data.user.id;

  // 🔥 log ID
  console.log("Employe ID:", userId);

  localStorage.setItem("userId", userId);
  localStorage.setItem("user", JSON.stringify(res.data.user));

  return res.data;
};
// ==========================
// MOT DE PASSE OUBLIÉ
// ==========================

// Envoyer demande (public)
export const sendMotPasseOublie = async (data) => {
  const res = await api.post("/mot-oublie/", data);
  return res.data;
};

// (Admin) voir toutes les demandes
export const getAllMotPasseOublie = async () => {
  const res = await api.get("/mot-oublie/");
  return res.data;
};

// (Admin) voir une demande
export const getMotPasseOublieById = async (id) => {
  const res = await api.get(`/mot-oublie/${id}`);
  return res.data;
};

// (Admin) traiter demande
export const traiterMotPasseOublie = async (id) => {
  const res = await api.put(`/mot-oublie/${id}/traiter`);
  return res.data;
};

// (Admin) supprimer demande
export const deleteMotPasseOublie = async (id) => {
  const res = await api.delete(`/mot-oublie/${id}`);
  return res.data;
};
//profil
export const getProfil = async () => {
  const role = localStorage.getItem("role");

  const url =
    role === "admin"
      ? "/profil/admin"
      : "/profil/employe";

  console.log("[getProfil] role:", role);
  console.log("[getProfil] url:", url);

  try {
    const res = await api.get(url);
    console.log("[getProfil] response:", res.data);
    return res.data;
  } catch (error) {
    console.error("[getProfil] error:", error);
    throw error;
  }
};
export const updateProfil = async (data) => {
  const role = localStorage.getItem("role");
  let url = role === "admin" ? "/profil/admin" : "/profil/employe";
  
  const res = await api.put(url, data);
  return res.data;
};

export const updatePassword = async (oldPassword, newPassword) => {
  const role = localStorage.getItem("role");
  let url = role === "admin" ? "/profil/admin/password" : "/profil/employe/password";
  
  const res = await api.patch(url, { oldPassword, newPassword });
  return res.data;
};
// ==========================
// ADMIN - EMPLOYÉS
// ==========================

// 🔹 Liste des employés
export const getAllEmployes = async () => {
  const res = await api.get("/admin/employes/");
  return res.data;
};

// 🔹 Voir un employé par ID
export const getEmployeById = async (id) => {
  const res = await api.get(`/admin/employes/${id}`);
  return res.data;
};

// 🔹 Ajouter un employé
export const createEmploye = async (data) => {
  const res = await api.post("/admin/employes/", data);
  return res.data;
};

// 🔹 Modifier un employé
export const updateEmploye = async (id, data) => {
  const res = await api.put(`/admin/employes/${id}`, data);
  return res.data;
};

// 🔹 Supprimer un employé
export const deleteEmploye = async (id) => {
  const res = await api.delete(`/admin/employes/${id}`);
  return res.data;
};

// 🔹 Activer / désactiver employé
export const toggleEmployeActif = async (id) => {
  const res = await api.patch(`/admin/employes/${id}/toggle-actif`);
  return res.data;
};
// ==========================
// ADMIN - RECOMPENSES
// ==========================

// 🔹 Liste des récompenses
export const getAllRecompenses = async () => {
  const res = await api.get("/admin/recompenses/");
  return res.data;
};

// 🔹 Voir une récompense par ID
export const getRecompenseById = async (id) => {
  const res = await api.get(`/admin/recompenses/${id}`);
  return res.data;
};

// 🔹 Ajouter une récompense
export const createRecompense = async (data) => {
  const res = await api.post("/admin/recompenses/", data);
  return res.data;
};

// 🔹 Modifier une récompense
export const updateRecompense = async (id, data) => {
  const res = await api.put(`/admin/recompenses/${id}`, data);
  return res.data;
};

// 🔹 Supprimer une récompense
export const deleteRecompense = async (id) => {
  const res = await api.delete(`/admin/recompenses/${id}`);
  return res.data;
};



// ================================
//  POINTAGE (ADMIN)
// ================================
// CREATE
export const createPointage = async (data) => {
  const res = await api.post("/admin/pointages/", data);
  return res.data;
};



// GET ALL 

export const getAllPointages = async () => {
  const res = await api.get("/admin/pointages/");
  return res.data;
};



// GET ONE POINTAGE

export const getPointageById = async (id) => {
  const res = await api.get(`/admin/pointages/${id}`);
  return res.data;
};



// UPDATE POINTAGE
export const updatePointage = async (id, data) => {
  const res = await api.put(`/admin/pointages/${id}`, data);
  return res.data;
};



// DELETE POINTAGE

export const deletePointage = async (id) => {
  const res = await api.delete(`/admin/pointages/${id}`);
  return res.data;
};




// ================================
// CREATE ECHANGE
// ================================
export const createEchange = async (data) => {
  const res = await api.post("/admin/echanges/", data);
  return res.data;
};


// ================================
// GET ALL
// ================================
export const getAllEchanges = async () => {
  const res = await api.get("/admin/echanges/");
  return res.data;
};


// ================================
// GET ONE
// ================================
export const getEchangeById = async (id) => {
  const res = await api.get(`/admin/echanges/${id}`);
  return res.data;
};


// ================================
// UPDATE
// ================================
export const updateEchange = async (id, data) => {
  const res = await api.put(`/admin/echanges/${id}`, data);
  return res.data;
};


// ================================
// DELETE
// ================================
export const deleteEchange = async (id) => {
  const res = await api.delete(`/admin/echanges/${id}`);
  return res.data;
};

// GET ALL — historique des pointages d'un employé
export const getPointagesEmploye = async (employeId) => {
  const res = await api.get(`/employe/${employeId}/pointages/`);
  return res.data;
};
// GET ONE — détail d'un pointage par ID
export const getPointageEmployeById = async (employeId, pointageId) => {
  const res = await api.get(`/employe/${employeId}/pointages/${pointageId}`);
  return res.data;
};


// ==========================
// EMPLOYÉ - RÉCOMPENSES
// ==========================

// 🔹 Liste des récompenses actives
export const getAllRecompensesEmploye = async () => {
  const res = await api.get("/employe/recompenses/");
  return res.data;
};

// 🔹 Voir une récompense par ID
export const getRecompenseByIdEmploye = async (id) => {
  const res = await api.get(`/employe/recompenses/${id}`);
  return res.data;
};

// ==========================
// EMPLOYÉ - ÉCHANGES
// ==========================

// 🔹 Historique des échanges
export const getHistoriqueEchanges = async () => {
  const res = await api.get("/employe/echanges/");
  return res.data;
};

// 🔹 Effectuer un échange
export const effectuerEchange = async (recompense_id) => {
  const res = await api.post("/employe/echanges/", { recompense_id });
  return res.data;
};


export default api;
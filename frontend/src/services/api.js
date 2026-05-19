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


export default api;
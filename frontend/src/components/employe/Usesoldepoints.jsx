import { useState, useEffect, useCallback } from "react";
import { getProfil } from "../../services/api";

/**
 * Hook personnalisé pour récupérer et synchroniser le solde de points
 * @returns {Object} { soldePoints, loading, error, refreshSolde }
 */
export const useSoldePoints = () => {
  const [soldePoints, setSoldePoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshSolde = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const profilData = await getProfil();
      // Gérer les différents formats de réponse
      const profil = profilData?.profil || profilData?.user || profilData;
      setSoldePoints(profil?.solde_points ?? 0);
    } catch (e) {
      setError(e.message || "Erreur lors de la synchronisation du solde");
      console.error("Erreur refreshSolde:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger au montage
  useEffect(() => {
    refreshSolde();
  }, [refreshSolde]);

  return { soldePoints, loading, error, refreshSolde };
};
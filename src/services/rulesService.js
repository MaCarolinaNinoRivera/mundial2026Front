const API_URL = process.env.REACT_APP_API_URL;

export const getScoringRules = async () => {
  const res = await fetch(`${API_URL}/scoring-rules`);
  if (!res.ok) throw new Error("Error cargando reglas de puntaje");
  return res.json();
};

export const getBadges = async () => {
  const res = await fetch(`${API_URL}/Badges`);
  if (!res.ok) throw new Error("Error cargando insignias");
  return res.json();
};

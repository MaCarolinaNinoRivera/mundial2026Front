const API_URL = process.env.REACT_APP_API_URL;

// Helper para obtener headers consistentes
const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

// Función centralizada para manejar la respuesta y evitar el error de JSON vacío
const handleResponse = async (res) => {
  if (!res.ok) {
    // Si el servidor responde con un error (400, 401, 500, etc)
    const errorText = await res.text();
    throw new Error(`Error ${res.status}: ${errorText || "Error desconocido"}`);
  }

  // Verificamos si hay contenido antes de intentar parsear JSON
  const contentType = res.headers.get("content-type");
  if (res.status !== 204 && contentType && contentType.includes("application/json")) {
    return res.json();
  }

  // Si no hay contenido (Status 204) o no es JSON, devolvemos un array vacío por defecto
  return [];
};

// --- Funciones Exportadas ---

export const getMatches = () => 
  fetch(`${API_URL}/matches`, { 
    headers: getHeaders() 
  }).then(handleResponse);

export const postPrediction = (matchId, homeGoals, awayGoals) =>
  fetch(`${API_URL}/predictions`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ 
        matchId, 
        predictedHomeGoals: homeGoals, 
        predictedAwayGoals: awayGoals 
    })
  }).then(handleResponse);

export const getMyPredictions = () =>
  fetch(`${API_URL}/predictions/my`, { 
    headers: getHeaders() 
  }).then(handleResponse);

export const getTodayMatches = () => 
  fetch(`${API_URL}/predictions/today`, { 
    headers: getHeaders() 
  }).then(handleResponse);
  
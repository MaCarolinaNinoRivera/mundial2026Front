const API_URL = process.env.REACT_APP_API_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

export const getMatches = () => 
  fetch(`${API_URL}/matches`, { headers: getHeaders() }).then(res => res.json());

export const createMatch = (matchData) =>
  fetch(`${API_URL}/matches`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(matchData)
  }).then(res => res.ok ? res.json() : Promise.reject("Error al crear"));

export const updateMatch = (id, updateData) =>
  fetch(`${API_URL}/matches/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(updateData)
  }).then(res => res.ok ? res : Promise.reject("Error al actualizar"));

export const deleteMatch = (id) =>
  fetch(`${API_URL}/matches/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  }).then(res => res.ok ? res : Promise.reject("Error al eliminar"));

// Añade esto a tu matchService.js existente
export const getResultsByDate = async (date) => {
    const res = await fetch(`${process.env.REACT_APP_API_URL}/Matches/results?date=${date}`, {
        headers: { "accept": "text/plain" }
    });
    if (!res.ok) throw new Error("Error al obtener resultados");
    return res.json();
};

export const lockAllTeams = () => 
  fetch(`${API_URL}/matches/lock-all-teams`, { method: "POST", headers: getHeaders() });

export const forceRankSnapshot = () => 
  fetch(`${API_URL}/matches/force-rank-snapshot`, { method: "POST", headers: getHeaders() });

// Acciones por Partido
export const getPlayersByMatch = (matchId) => 
  fetch(`${API_URL}/matches/${matchId}/players`, { headers: getHeaders() }).then(res => res.json());

export const updateMatchStats = (matchId, stats) => 
  fetch(`${API_URL}/admin/matches/${matchId}/stats`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(stats)
  });

export const distributePoints = (matchId) => 
  fetch(`${API_URL}/admin/matches/${matchId}/distribute-points`, { method: "POST", headers: getHeaders() });

// Busca esta función en tu matchService.js y corrígela así:
export const addMatchEvent = (matchId, event) => 
  fetch(`${API_URL}/admin/matches/matches/${matchId}/events`, { // Verifica si tu API pide /admin/matches/${matchId}/events
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(event)
  }).then(res => res.ok ? res.json() : Promise.reject("Error al registrar evento"));

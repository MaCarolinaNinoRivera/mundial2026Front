// src/services/playerService.js
const API_URL = process.env.REACT_APP_API_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

const handleResponse = async (res) => {
  if (!res.ok) {
    // Si es 401, podrías redirigir al login
    if (res.status === 401) {
      localStorage.clear();
      window.location.href = "/login";
    }
    const errorText = await res.text();
    throw new Error(errorText || `Error ${res.status}`);
  }
  
  // Solo intentar .json() si el status no es 204 (No Content) y hay contenido
  const contentType = res.headers.get("content-type");
  if (res.status !== 204 && contentType && contentType.includes("application/json")) {
    return res.json();
  }
  return null; 
};

export const getCountryInfo = () => 
  fetch(`${API_URL}/Countries/info`, { headers: getHeaders() }).then(handleResponse);

export const getMyTeam = () => 
  fetch(`${API_URL}/user-team/my`, { headers: getHeaders() }).then(handleResponse);

export const searchPlayers = (filters) => {
  const query = new URLSearchParams(filters).toString();
  return fetch(`${API_URL}/Players?${query}`, { headers: getHeaders() }).then(handleResponse);
};

export const buyPlayer = (playerId) => 
  fetch(`${API_URL}/user-team/buy`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ playerId })
  }).then(handleResponse);

export const removePlayer = (footballPlayerId) => 
  fetch(`${API_URL}/user-team/remove-player/${footballPlayerId}`, {
    method: "DELETE",
    headers: getHeaders()
  }).then(handleResponse);
  
// Añade esto a tu playerService.js
export const updateTeamKit = (primaryColor, secondaryColor) => 
  fetch(`${API_URL}/user-team/my/kit`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ primaryColor, secondaryColor })
  }).then(handleResponse);

// Para traer a los 11 que están en la cancha
export const getLineup = (matchId) => 
  fetch(`${API_URL}/user-team/lineup/${matchId}`, { 
    headers: getHeaders() 
  }).then(res => res.json());

// Para traer a los que están esperando en el banquillo
export const getBench = (matchId) => 
  fetch(`${API_URL}/user-team/bench/${matchId}`, { 
    headers: getHeaders() 
  }).then(res => res.json());

// Para ejecutar el cambio (POST)
export const substitute = (subData) => 
  fetch(`${API_URL}/user-team/substitute`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(subData)
  }).then(res => {
    if (!res.ok) throw new Error("No se pudo realizar el cambio. ¿Quizás ya agotaste los 3?");
    return res.json();
  });

  // Para guardar los 11 titulares iniciales
export const saveInitialLineup = (lineupData) => 
  fetch(`${API_URL}/user-team/lineup`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(lineupData)
  }).then(handleResponse);
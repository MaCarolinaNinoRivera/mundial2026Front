const API_URL = process.env.REACT_APP_API_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

export const getMatches = () => 
  fetch(`${API_URL}/matches`, { headers: getHeaders() }).then(res => res.json());

export const postPrediction = (matchId, homeGoals, awayGoals) =>
  fetch(`${API_URL}/predictions`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ 
        matchId, 
        predictedHomeGoals: homeGoals, 
        predictedAwayGoals: awayGoals 
    })
  }).then(res => {
      if (!res.ok) throw new Error("No se pudo guardar la predicción");
      return res.json();
  });

export const getMyPredictions = () =>
  fetch(`${API_URL}/predictions/my`, { headers: getHeaders() }).then(res => res.json());

export const getTodayMatches = () => 
  fetch(`${process.env.REACT_APP_API_URL}/predictions/today`, { 
    headers: getHeaders() 
  }).then(res => res.json());

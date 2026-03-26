const API_URL = process.env.REACT_APP_API_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

export const getLeaderboard = () => 
  fetch(`${API_URL}/Leaderboard`, { headers: getHeaders() }).then(res => res.json());

export const getUserBadges = () =>
  fetch(`${API_URL}/Leaderboard/badges`, { headers: getHeaders() }).then(res => res.json());

export const getTrends = () => 
  fetch(`${API_URL}/Leaderboard/trends`, { headers: getHeaders() }).then(res => res.json());

const BASE_URL = process.env.REACT_APP_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getUserPlayers() {
  const res = await fetch(`${BASE_URL}/UserPlayer`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });
  if (!res.ok) {
    throw new Error(`Error fetching players: ${res.status}`);
  }
  return res.json();
}

export async function createUserPlayer(userPlayerDto) {
  const res = await fetch(`${BASE_URL}/UserPlayer`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(userPlayerDto),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || `Error creating player: ${res.status}`);
  }
  return res.json();
}

export async function deleteUserPlayer(playerId) {
  const res = await fetch(`${BASE_URL}/UserPlayer?playerId=${playerId}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
  });
  if (!res.ok) {
    if (res.status === 404) {
      console.warn(`Player with id ${playerId} not found on delete`);
      return;
    }
    throw new Error(`Error deleting player: ${res.status}`);
  }
}

const BASE_URL = process.env.REACT_APP_API_URL;

export async function refreshToken() {
  const refreshToken = localStorage.getItem("refreshToken");

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error("Refresh token failed");
  }

  return res.json();
}

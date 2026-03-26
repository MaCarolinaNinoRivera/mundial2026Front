import { refreshToken } from "./authService";

export async function apiFetch(url, options = {}, retry = true) {
  const token = localStorage.getItem("token");
  const headers = {
    ...options.headers,
    Authorization: token ? `Bearer ${token}` : "",
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (res.status === 401 && retry) {
      // Intentar refresh
      try {
        const newTokens = await refreshToken();
        localStorage.setItem("token", newTokens.token);
        localStorage.setItem("refreshToken", newTokens.refreshToken);

        // Reintentar original
        const retryRes = await fetch(url, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${newTokens.token}`,
          },
        });
        return retryRes;
      } catch (refreshError) {
        // si falla el refresh, forzar logout
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("role");
        window.location.href = "/login";
        throw refreshError;
      }
    }

    return res;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

const BASE_URL = process.env.REACT_APP_API_URL;

export async function registerUser(userData) {
  // Ajustado a la ruta de tu curl: /api/auth/register
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Accept": "*/*",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  // Es buena práctica verificar si la respuesta es exitosa antes de hacer .json()
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || "Error en el registro");
  }

  return res.json();
}

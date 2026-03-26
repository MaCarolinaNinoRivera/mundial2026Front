const API_URL = process.env.REACT_APP_API_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${localStorage.getItem("token")}`
});

export const getNextQuestion = async () => {
  const res = await fetch(`${API_URL}/trivia-game/next`, { headers: getHeaders() });
  if (res.status === 204) return null; // No hay más preguntas
  if (!res.ok) throw new Error("Error al obtener la trivia");
  return res.json();
};

export const sendAnswer = async (questionId, selectedOption) => {
  const res = await fetch(`${API_URL}/trivia-game/answer`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ questionId, selectedOption })
  });
  if (!res.ok) throw new Error("Error al enviar la respuesta");
  return res.json();
};

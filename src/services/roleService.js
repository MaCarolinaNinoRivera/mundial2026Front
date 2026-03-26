import { apiFetch } from "./api";
const BASE_URL = process.env.REACT_APP_API_URL;

export async function getRoles() {
  const response = await apiFetch(`${BASE_URL}/Role`);
   if (!response.ok) {
    throw new Error("Error fetching time zones");
  }
  return response.json();
}
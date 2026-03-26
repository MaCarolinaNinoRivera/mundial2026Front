import { apiFetch } from "./api";

const BASE_URL = process.env.REACT_APP_API_URL;

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getAllGroups() {
  const res = await apiFetch(`${BASE_URL}/Group`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  return res.json();
}

export async function getGroupNames() {
  const res = await apiFetch(`${BASE_URL}/Group/groups`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  return res.json();
}

export async function getCountries() {
  const res = await apiFetch(`${BASE_URL}/Group/countries`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  return res.json();
}

export async function getCountriesByGroup(groupName) {
  const res = await apiFetch(`${BASE_URL}/Group/countries/${encodeURIComponent(groupName)}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  return res.json();
}

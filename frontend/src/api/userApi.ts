import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3300/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Получить текущего пользователя
export async function getMe() {
  const response = await API.get("/user/get/me");

  return response.data;
}

export type SearchUser = {
  _id: string;
  username: string;
  profile_image?: string;
};

export async function searchUsers(username: string) {
  const response = await API.get<SearchUser[]>(
    `/user/search/${encodeURIComponent(username)}`,
  );
  return response.data;
}

export async function addUserToSearch(username: string) {
  const response = await API.post(`/user/add-to-search`, { username });
  return response.data;
}

export async function clearSearchHistory() {
  const response = await API.delete(`/user/search/clear`);
  return response.data;
}

export default API;

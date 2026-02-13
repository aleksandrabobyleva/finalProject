import axios from "axios";

// ================= AXIOS INSTANCE =================

export const API = axios.create({
  baseURL: "http://localhost:3300/api",
  withCredentials: true,
});

const token = localStorage.getItem("token");

if (token) {
  API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

// ================= TYPES =================

interface LoginData {
  login: string;
  password: string;
}

interface LoginResponse {
  data: {
    token: string;
  };
}

export interface RegisterData {
  email: string;
  full_name: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  data: {
    token: string;
    user?: {
      id: string;
      email: string;
      username: string;
      full_name: string;
    };
  };
}

// ================= AUTH REQUESTS =================

export const loginUser = async (
  userData: LoginData,
): Promise<LoginResponse> => {
  const response = await API.post("/auth/login", userData);

  const token = response.data?.token;

  if (token) {
    localStorage.setItem("token", token);

    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  return response;
};

export const registerUser = async (
  userData: RegisterData,
): Promise<RegisterResponse> => {
  const response = await API.post("/auth/register", userData);

  const token = response.data?.token;

  if (token) {
    localStorage.setItem("token", token);

    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  return response;
};

export const logoutUser = async () => {
  try {
    await API.post("/auth/logout");
  } catch (e) {
    console.error("Logout API error:", e);
  }

  localStorage.removeItem("token");
  delete API.defaults.headers.common["Authorization"];
};

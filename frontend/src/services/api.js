import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Se o token expirou ou é inválido, encerra a sessão e volta para o login.
// Só reage ao código do backend: outros 401 (login errado, senha atual
// incorreta) continuam sendo tratados pelas próprias telas.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.code === "AUTH_TOKEN_INVALID") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;

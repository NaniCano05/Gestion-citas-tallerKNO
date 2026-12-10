import axios from "axios";

const solicitudesGetEnCurso = new Map();

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.endsWith("/usuarios/login");
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  },
);

export default apiClient;

export function getDedupe(url, config = {}) {
  const sesion = config.headers?.Authorization || localStorage.getItem("token") || "publica";
  const key = `${url}:${JSON.stringify(config.params || {})}:${sesion}`;
  const solicitudExistente = solicitudesGetEnCurso.get(key);
  if (solicitudExistente) return solicitudExistente;

  const solicitud = apiClient.get(url, config);
  solicitudesGetEnCurso.set(key, solicitud);
  const limpiar = () => {
    if (solicitudesGetEnCurso.get(key) === solicitud) solicitudesGetEnCurso.delete(key);
  };
  solicitud.then(limpiar, limpiar);
  return solicitud;
}

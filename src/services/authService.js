import apiClient, { getDedupe } from "../api/apiClient";

export function iniciarSesion(credenciales) {
  return apiClient.post("/usuarios/login", credenciales);
}

export function obtenerPerfil() {
  return getDedupe("/usuarios/perfil");
}

export function actualizarPerfil(id, datos) {
  return apiClient.put(`/usuarios/${id}`, datos);
}

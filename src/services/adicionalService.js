import apiClient from "../api/apiClient";

export async function listarAdicionales() {
  const respuesta = await apiClient.get("/servicios-adicionales");
  return respuesta.data.data;
}

export async function obtenerAdicional(id) {
  const respuesta = await apiClient.get(`/servicios-adicionales/${id}`);
  return respuesta.data.data;
}

export async function listarAdicionalesActivos() {
  const respuesta = await apiClient.get("/servicios-adicionales/activos");
  return respuesta.data.data;
}

export async function crearAdicional(datos) {
  const respuesta = await apiClient.post("/servicios-adicionales", datos);
  return respuesta.data.data;
}

export async function actualizarAdicional(id, datos) {
  const respuesta = await apiClient.put(`/servicios-adicionales/${id}`, datos);
  return respuesta.data.data;
}

export async function cambiarEstadoAdicional(id, activo) {
  const respuesta = await apiClient.patch(`/servicios-adicionales/${id}/estado`, { activo });
  return respuesta.data.data;
}

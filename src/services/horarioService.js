import apiClient from "../api/apiClient";

export async function listarDiasSemana() {
  const respuesta = await apiClient.get("/dias-semana");
  return respuesta.data.data;
}

export async function obtenerDiaSemana(id) {
  const respuesta = await apiClient.get(`/dias-semana/${id}`);
  return respuesta.data.data;
}

export async function listarHorariosAtencion() {
  const respuesta = await apiClient.get("/horarios-atencion");
  return respuesta.data.data;
}

export async function obtenerHorarioAtencion(id) {
  const respuesta = await apiClient.get(`/horarios-atencion/${id}`);
  return respuesta.data.data;
}

export async function listarTiposRestriccionHorario() {
  const respuesta = await apiClient.get("/tipos-restriccion-horario");
  return respuesta.data.data;
}

export async function listarRestriccionesHorario() {
  const respuesta = await apiClient.get("/restricciones-horario");
  return respuesta.data.data;
}

export async function crearRestriccionHorario(datos) {
  const respuesta = await apiClient.post("/restricciones-horario", datos);
  return respuesta.data.data;
}

export async function actualizarRestriccionHorario(id, datos) {
  const respuesta = await apiClient.put(`/restricciones-horario/${id}`, datos);
  return respuesta.data.data;
}

export async function cambiarEstadoRestriccionHorario(id, activo) {
  const respuesta = await apiClient.patch(`/restricciones-horario/${id}/estado`, { activo });
  return respuesta.data.data;
}

export async function obtenerRestriccionHorario(id) {
  const respuesta = await apiClient.get(`/restricciones-horario/${id}`);
  return respuesta.data.data;
}

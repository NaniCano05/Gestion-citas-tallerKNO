import apiClient from "../api/apiClient";

export async function listarEstadosCita() {
  const respuesta = await apiClient.get("/estados-cita");
  return respuesta.data.data;
}

export async function listarCitas() {
  const respuesta = await apiClient.get("/citas");
  return respuesta.data.data;
}

export async function obtenerCita(id) {
  const respuesta = await apiClient.get(`/citas/${id}`);
  return respuesta.data.data;
}

export async function listarCitasCliente(clienteId) {
  const respuesta = await apiClient.get(`/citas/cliente/${clienteId}`);
  return respuesta.data.data;
}

export async function listarCitasEmpleado(empleadoId) {
  const respuesta = await apiClient.get(`/citas/empleado/${empleadoId}`);
  return respuesta.data.data;
}

export async function cancelarCita(id, motivoCancelacion) {
  const respuesta = await apiClient.patch(`/citas/${id}/cancelar`, {
    motivoCancelacion,
  });
  return respuesta.data.data;
}

export async function cambiarEstadoCita(id, estadoCitaId) {
  const respuesta = await apiClient.patch(`/citas/${id}/estado`, {
    estadoCitaId,
  });
  return respuesta.data.data;
}

export async function consultarAgendaDiaria(fecha) {
  const respuesta = await apiClient.get("/citas/agenda-diaria", {
    params: { fecha },
  });
  return respuesta.data.data;
}

export async function consultarAgendaEmpleado(empleadoId, fecha) {
  const respuesta = await apiClient.get(`/citas/agenda-empleado/${empleadoId}`, {
    params: { fecha },
  });
  return respuesta.data.data;
}

export async function consultarDisponibilidad(datos) {
  const respuesta = await apiClient.post("/citas/disponibilidad", datos);
  return respuesta.data.data;
}

export async function crearCita(datos) {
  const respuesta = await apiClient.post("/citas", datos);
  return respuesta.data.data;
}

export async function actualizarCita(id, datos) {
  const respuesta = await apiClient.put(`/citas/${id}`, datos);
  return respuesta.data.data;
}

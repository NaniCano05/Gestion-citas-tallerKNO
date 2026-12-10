import apiClient from "../api/apiClient";

export async function listarEmpleados() {
  const respuesta = await apiClient.get("/empleados");
  return respuesta.data.data;
}

export async function obtenerEmpleado(id) {
  const respuesta = await apiClient.get(`/empleados/${id}`);
  return respuesta.data.data;
}

export async function consultarAgendaOperativaEmpleado(id, fecha) {
  const respuesta = await apiClient.get(`/empleados/${id}/agenda`, {
    params: { fecha },
  });
  return respuesta.data.data;
}

export async function listarEmpleadosActivos(servicioId) {
  const respuesta = await apiClient.get("/empleados/activos", {
    params: servicioId ? { servicioId } : {},
  });
  return respuesta.data.data;
}

export async function listarUsuariosEmpleado() {
  const respuesta = await apiClient.get("/usuarios", {
    params: { rol: "Empleado" },
  });
  return respuesta.data.data;
}

export async function crearEmpleado(datos) {
  const respuesta = await apiClient.post("/empleados", datos);
  return respuesta.data.data;
}

export async function actualizarEmpleado(id, datos) {
  const respuesta = await apiClient.put(`/empleados/${id}`, datos);
  return respuesta.data.data;
}

export async function cambiarEstadoEmpleado(id, activo) {
  const respuesta = await apiClient.patch(`/empleados/${id}/estado`, {
    activo,
  });
  return respuesta.data.data;
}

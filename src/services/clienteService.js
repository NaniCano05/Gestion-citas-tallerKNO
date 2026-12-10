import apiClient from "../api/apiClient";

export async function registrarCliente(datos) {
  const respuesta = await apiClient.post("/usuarios/registro", datos);
  return respuesta.data.data;
}

export async function listarClientes() {
  const respuesta = await apiClient.get("/usuarios", {
    params: { rol: "Cliente" },
  });
  return respuesta.data.data;
}

export async function listarUsuariosPorRol(rol) {
  const respuesta = await apiClient.get("/usuarios", { params: { rol } });
  return respuesta.data.data;
}

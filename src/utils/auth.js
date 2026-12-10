export function obtenerRol(usuario) {
  if (typeof usuario?.rol === "string") return usuario.rol;
  return usuario?.rol?.nombre ?? "";
}

export function puedeConsultarCita(cita, usuario) {
  const rol = obtenerRol(usuario);
  if (rol === "Administrador") return true;
  if (rol === "Cliente") {
    return Number(cita?.clienteId ?? cita?.cliente?.id) === Number(usuario?.id);
  }
  if (rol === "Empleado") {
    return Number(cita?.empleadoId ?? cita?.empleado?.id) === Number(usuario?.empleado?.id);
  }
  return false;
}

export function puedeConsultarRegistro(tipo, registro, usuario) {
  if (!registro) return false;
  const rol = obtenerRol(usuario);
  if (rol === "Administrador") return true;
  if (tipo === "cita") return puedeConsultarCita(registro, usuario);
  if (tipo === "empleado") {
    return (
      rol === "Empleado" &&
      registro.activo === true &&
      Number(registro.id) === Number(usuario?.empleado?.id)
    );
  }
  if (tipo === "restriccion") return false;
  return ["servicio", "adicional"].includes(tipo) && registro.activo === true;
}

export function obtenerMensajeError(error) {
  const data = error.response?.data;
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "El sistema tardó demasiado en responder. Inténtalo de nuevo en unos momentos.";
  }
  if (Array.isArray(data?.validationErrors) && data.validationErrors.length) {
    return data.validationErrors.map((item) => item.message).join(" ");
  }
  if (data?.message) return data.message;
  if (error.request)
    return "No se pudo conectar con el sistema. Revisa tu conexión e inténtalo de nuevo.";
  return error.message || "Ocurrió un error. Inténtalo de nuevo.";
}

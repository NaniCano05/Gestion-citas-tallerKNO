import { useEffect, useMemo, useState } from "react";
import { consultarAgendaEmpleado } from "../services/citaService";
import { obtenerMensajeError } from "../utils/auth";

export function generarHorasDisponibles(agenda, duracionMinutos) {
  if (!agenda || !Number.isInteger(duracionMinutos) || duracionMinutos <= 0) return [];
  const citas = agenda.citas || [];
  const restricciones = agenda.restricciones || [];
  const horas = new Set();
  const aMinutos = (hora) => {
    const [hh, mm] = hora.split(":").map(Number);
    return hh * 60 + mm;
  };
  const formatoHora = (minutos) =>
    `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

  for (const horario of agenda.horarios || []) {
    for (
      let inicio = aMinutos(horario.horaInicio);
      inicio + duracionMinutos <= aMinutos(horario.horaFin);
      inicio += 15
    ) {
      const fin = inicio + duracionMinutos;
      const bloqueadoPorCita = citas.some(
        (cita) => inicio < aMinutos(cita.horaFin) && fin > aMinutos(cita.horaInicio),
      );
      const bloqueadoPorRestriccion = restricciones.some(
        (restriccion) =>
          restriccion.todoElDia ||
          (restriccion.horaInicio &&
            restriccion.horaFin &&
            inicio < aMinutos(restriccion.horaFin) &&
            fin > aMinutos(restriccion.horaInicio)),
      );
      if (!bloqueadoPorCita && !bloqueadoPorRestriccion) horas.add(formatoHora(inicio));
    }
  }
  return [...horas].sort();
}

export default function useAgendaEmpleado(empleadoId, fecha) {
  const [respuesta, setRespuesta] = useState(null);
  const clave = `${empleadoId || ""}-${fecha || ""}`;
  useEffect(() => {
    if (!empleadoId || !fecha) return undefined;
    let vigente = true;
    consultarAgendaEmpleado(empleadoId, fecha)
      .then((agenda) => {
        if (vigente) setRespuesta({ clave, agenda, error: "" });
      })
      .catch((fallo) => {
        if (vigente)
          setRespuesta({
            clave,
            agenda: null,
            error: obtenerMensajeError(fallo),
          });
      });
    return () => {
      vigente = false;
    };
  }, [empleadoId, fecha, clave]);

  const vigente = respuesta?.clave === clave;
  return useMemo(
    () => ({
      agenda: vigente ? respuesta.agenda : null,
      error: vigente ? respuesta.error : "",
      cargando: Boolean(empleadoId && fecha && !vigente),
    }),
    [empleadoId, fecha, respuesta, vigente],
  );
}

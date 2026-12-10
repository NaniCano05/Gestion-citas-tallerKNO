function minutosDesdeMedianoche(hora) {
  if (typeof hora !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora.slice(0, 5))) return NaN;
  const [horas, minutos] = hora.slice(0, 5).split(":").map(Number);
  return horas * 60 + minutos;
}

function citaBloqueaHorario(cita) {
  const estado = cita.estadoCita;
  return estado?.bloqueaDisponibilidad === true;
}

export function generarHorasDisponibles(agenda, duracionMinutos, servicioId, citaIdExcluir) {
  if (!agenda || !Number.isInteger(duracionMinutos) || duracionMinutos <= 0) return [];

  if (servicioId != null) {
    const serviciosAsignados = agenda.empleado?.servicios;
    if (
      !Array.isArray(serviciosAsignados) ||
      !serviciosAsignados.some(
        (servicio) => Number(servicio.id) === Number(servicioId) && servicio.activo !== false,
      )
    )
      return [];
  }

  const citas = (agenda.citas || []).filter(
    (cita) => Number(cita.id) !== Number(citaIdExcluir) && citaBloqueaHorario(cita),
  );
  const restricciones = (agenda.restricciones || []).filter(
    (restriccion) => restriccion.activo !== false,
  );
  const horas = new Set();

  for (const horario of agenda.horarios || []) {
    if (horario.activo === false) continue;

    const inicioHorario = minutosDesdeMedianoche(horario.horaInicio);
    const finHorario = minutosDesdeMedianoche(horario.horaFin);
    if (
      !Number.isFinite(inicioHorario) ||
      !Number.isFinite(finHorario) ||
      finHorario <= inicioHorario
    )
      continue;

    for (let inicio = inicioHorario; inicio + duracionMinutos <= finHorario; inicio += 15) {
      const fin = inicio + duracionMinutos;
      const bloqueadoPorCita = citas.some((cita) => {
        const inicioCita = minutosDesdeMedianoche(cita.horaInicio);
        const finCita = minutosDesdeMedianoche(cita.horaFin);
        return (
          Number.isFinite(inicioCita) &&
          Number.isFinite(finCita) &&
          inicio < finCita &&
          fin > inicioCita
        );
      });
      const bloqueadoPorRestriccion = restricciones.some((restriccion) => {
        if (restriccion.todoElDia) return true;
        const inicioRestriccion = minutosDesdeMedianoche(restriccion.horaInicio);
        const finRestriccion = minutosDesdeMedianoche(restriccion.horaFin);
        return (
          Number.isFinite(inicioRestriccion) &&
          Number.isFinite(finRestriccion) &&
          inicio < finRestriccion &&
          fin > inicioRestriccion
        );
      });

      if (!bloqueadoPorCita && !bloqueadoPorRestriccion) {
        horas.add(
          `${String(Math.floor(inicio / 60)).padStart(2, "0")}:${String(inicio % 60).padStart(2, "0")}`,
        );
      }
    }
  }

  return [...horas].sort();
}

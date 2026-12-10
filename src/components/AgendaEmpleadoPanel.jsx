export default function AgendaEmpleadoPanel({
  empleadoId,
  fecha,
  agenda,
  cargando,
  error,
  horaSeleccionada,
}) {
  if (!empleadoId || !fecha)
    return (
      <p className="text-sm text-muted">Selecciona técnico y fecha para consultar su agenda.</p>
    );
  if (cargando)
    return (
      <p role="status" className="text-sm text-muted">
        Consultando agenda del técnico…
      </p>
    );
  if (error)
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    );
  if (!agenda) return null;

  return (
    <div className="space-y-4 text-sm">
      <div>
        <h3 className="mb-2 font-semibold text-brand-950">Horario de atención</h3>
        {agenda.horarios.length ? (
          <ul className="space-y-1">
            {agenda.horarios.map((horario) => (
              <li key={horario.id}>
                {horario.horaInicio}–{horario.horaFin}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-amber-800">El establecimiento no atiende en esta fecha.</p>
        )}
      </div>
      <div>
        <h3 className="mb-2 font-semibold text-brand-950">Citas ocupadas</h3>
        {agenda.citas.length ? (
          <ul className="space-y-2">
            {agenda.citas.map((cita) => (
              <li key={cita.id} className="rounded-lg bg-brand-50 p-3">
                <strong>
                  {cita.horaInicio}–{cita.horaFin}
                </strong>{" "}
                · {cita.servicio?.nombre}
                <br />
                <span className="text-muted">{cita.estadoCita?.nombre}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-green-800">No hay citas que ocupen horario.</p>
        )}
      </div>
      <div>
        <h3 className="mb-2 font-semibold text-brand-950">Restricciones</h3>
        {agenda.restricciones.length ? (
          <ul className="space-y-2">
            {agenda.restricciones.map((item) => (
              <li key={item.id} className="rounded-lg bg-copper-100 p-3 text-copper-700">
                {item.todoElDia
                  ? "Todo el día"
                  : `${item.horaInicio || "—"}–${item.horaFin || "—"}`}{" "}
                · {item.motivo}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-green-800">No hay restricciones activas.</p>
        )}
      </div>
      {horaSeleccionada && (
        <p role="status" className="rounded-lg bg-green-50 p-3 font-semibold text-green-800">
          Inicio seleccionado: {horaSeleccionada}
        </p>
      )}
    </div>
  );
}

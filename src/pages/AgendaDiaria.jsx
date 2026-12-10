import { useEffect, useState } from "react";
import { ApiError, EmptyState, PageLoading } from "../components/ApiMessage";
import { consultarAgendaDiaria } from "../services/citaService";
import { obtenerMensajeError } from "../utils/auth";
import { fechaLocalISO } from "../utils/format";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

function nombreEmpleado(empleado) {
  return (
    [empleado.usuario?.nombre, empleado.usuario?.primerApellido].filter(Boolean).join(" ") ||
    empleado.codigoEmpleado
  );
}

function minutos(hora) {
  const [horas, minutosHora] = hora.split(":").map(Number);
  return horas * 60 + minutosHora;
}

function hora(minuto) {
  return `${String(Math.floor(minuto / 60)).padStart(2, "0")}:${String(minuto % 60).padStart(2, "0")}`;
}

function crearIntervalos(horarios = []) {
  const intervalos = new Set();
  for (const horario of horarios) {
    for (
      let inicio = minutos(horario.horaInicio);
      inicio < minutos(horario.horaFin);
      inicio += 30
    ) {
      intervalos.add(`${hora(inicio)}|${hora(Math.min(inicio + 30, minutos(horario.horaFin)))}`);
    }
  }
  return [...intervalos].map((intervalo) => intervalo.split("|"));
}

export default function AgendaDiaria() {
  const [fecha, setFecha] = useState(fechaLocalISO);
  const [agenda, setAgenda] = useState(null);
  const [fallo, setFallo] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    consultarAgendaDiaria(fecha)
      .then((resultado) => {
        if (vigente) {
          setAgenda(resultado);
          setFallo(null);
        }
      })
      .catch((fallo) => {
        if (vigente) setFallo({ fecha, mensaje: obtenerMensajeError(fallo) });
      });
    return () => {
      vigente = false;
    };
  }, [fecha, version]);

  const cargando = agenda?.fecha !== fecha && fallo?.fecha !== fecha;
  const error = fallo?.fecha === fecha ? fallo.mensaje : "";
  const restriccionesGenerales = agenda?.restriccionesGenerales || [];
  const intervalos = crearIntervalos(agenda?.horarios || []);
  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Vista general · Administración</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Agenda diaria</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta citas, horarios de atención y restricciones del establecimiento.
          </p>
        </div>
      </section>
      <section className="page-shell">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <p className="section-copy">Los datos se muestran para la fecha seleccionada.</p>
          <label className="block">
            <span className="mb-1 block font-semibold">Fecha</span>
            <input
              type="date"
              value={fecha}
              onChange={(event) => setFecha(event.target.value)}
              className="field-control"
            />
          </label>
        </div>
        <ApiError message={error} onRetry={() => setVersion((actual) => actual + 1)} />
        {cargando ? (
          <PageLoading />
        ) : error ? null : !agenda || agenda.fecha !== fecha ? null : (
          <>
            {restriccionesGenerales.length > 0 && (
              <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
                <h2 className="font-semibold text-amber-950">Restricciones del establecimiento</h2>
                <ul className="mt-2 space-y-1 text-sm text-amber-900">
                  {restriccionesGenerales.map((item) => (
                    <li key={item.id}>
                      {item.todoElDia
                        ? "Todo el día"
                        : `${item.horaInicio || "—"}–${item.horaFin || "—"}`}{" "}
                      · {item.motivo}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!agenda.empleados?.length ? (
              <EmptyState>No hay empleados activos para mostrar.</EmptyState>
            ) : !intervalos.length ? (
              <EmptyState>
                El establecimiento no tiene horario de atención para esta fecha.
              </EmptyState>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-green-900">
                    Disponible
                  </span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-900">
                    Cita asignada
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-950">
                    Restricción
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-surface">
                  <Table className="min-w-250">
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="sticky left-0 z-10 min-w-32 bg-slate-100">
                          Hora
                        </TableHead>
                        {agenda.empleados.map((empleado) => (
                          <TableHead key={empleado.id} className="min-w-48">
                            {nombreEmpleado(empleado)}
                            <span className="mt-1 block normal-case font-normal text-muted">
                              {empleado.especialidad?.nombre || "Técnico"}
                            </span>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {intervalos.map(([inicio, fin]) => (
                        <TableRow key={`${inicio}-${fin}`}>
                          <TableHead
                            scope="row"
                            className="sticky left-0 bg-surface text-xs text-brand-950"
                          >
                            {inicio}–{fin}
                          </TableHead>
                          {agenda.empleados.map((empleado) => {
                            const desde = minutos(inicio);
                            const hasta = minutos(fin);
                            const cita = (empleado.citas || []).find(
                              (item) =>
                                item.estadoCita?.bloqueaDisponibilidad === true &&
                                desde < minutos(item.horaFin) &&
                                hasta > minutos(item.horaInicio),
                            );
                            const restricciones = [
                              ...restriccionesGenerales,
                              ...(empleado.restricciones || []),
                            ].filter((item) => item.activo !== false);
                            const restriccion = restricciones.find(
                              (item) =>
                                item.todoElDia ||
                                (item.horaInicio &&
                                  item.horaFin &&
                                  desde < minutos(item.horaFin) &&
                                  hasta > minutos(item.horaInicio)),
                            );
                            return (
                              <TableCell key={empleado.id} className="min-w-48">
                                <div
                                  className={`min-h-16 rounded-lg p-2 text-xs leading-relaxed ${cita ? "bg-blue-50 text-blue-950" : restriccion ? "bg-amber-50 text-amber-950" : "bg-green-50 text-green-900"}`}
                                >
                                  {cita ? (
                                    <>
                                      <strong className="block">Cita asignada</strong>
                                      <span>
                                        {cita.horaInicio}–{cita.horaFin} · {cita.servicio?.nombre}
                                      </span>
                                      <span className="block">
                                        {[cita.cliente?.nombre, cita.cliente?.primerApellido]
                                          .filter(Boolean)
                                          .join(" ")}
                                      </span>
                                      <span className="block">{cita.estadoCita?.nombre}</span>
                                      <Link
                                        to={`/citas/${cita.id}`}
                                        className="mt-1 inline-block font-semibold text-brand-800 underline"
                                      >
                                        Ver detalle
                                      </Link>
                                    </>
                                  ) : restriccion ? (
                                    <>
                                      <strong className="block">Restricción</strong>
                                      <span>
                                        {restriccion.todoElDia
                                          ? "Todo el día"
                                          : `${restriccion.horaInicio}–${restriccion.horaFin}`}
                                      </span>
                                      <span className="block">{restriccion.motivo}</span>
                                    </>
                                  ) : (
                                    "Disponible"
                                  )}
                                </div>
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}

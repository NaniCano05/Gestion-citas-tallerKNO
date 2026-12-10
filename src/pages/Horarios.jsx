import { useEffect, useMemo, useState } from "react";
import { ApiError, EmptyState, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import {
  listarDiasSemana,
  listarHorariosAtencion,
  obtenerDiaSemana,
  obtenerHorarioAtencion,
} from "../services/horarioService";

function horaDia(valor) {
  const texto = String(valor || "");
  return texto.includes("T") ? new Date(texto).toISOString().slice(11, 16) : texto.slice(0, 5);
}

function fechaISO(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function desdeFechaISO(valor) {
  const [anio, mes, dia] = valor.split("-").map(Number);
  return new Date(anio, mes - 1, dia, 12);
}

function lunesDe(fecha) {
  const lunes = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 12);
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  return lunes;
}

function sumarDias(fecha, cantidad) {
  const resultado = new Date(fecha);
  resultado.setDate(resultado.getDate() + cantidad);
  return resultado;
}

function numeroDia(fecha) {
  return fecha.getDay() || 7;
}

function nombreDia(fecha) {
  return new Intl.DateTimeFormat("es-CR", { weekday: "long" }).format(fecha);
}

function formatoFecha(fecha, opciones) {
  return new Intl.DateTimeFormat("es-CR", opciones).format(fecha);
}

export default function Horarios() {
  const { items, cargando, error, recargar } = useApiList(listarHorariosAtencion);
  const {
    items: dias,
    cargando: cargandoDias,
    error: errorDias,
    recargar: recargarDias,
  } = useApiList(listarDiasSemana);
  const hoyISO = fechaISO(new Date());
  const [inicioSemana, setInicioSemana] = useState(() => fechaISO(lunesDe(new Date())));
  const [fechaSeleccionada, setFechaSeleccionada] = useState(hoyISO);
  const [detalleDia, setDetalleDia] = useState(null);
  const [detalleHorario, setDetalleHorario] = useState({ id: null, horario: null, error: "" });
  const horariosPorDia = useMemo(
    () =>
      [...dias]
        .sort((a, b) => a.numeroOrden - b.numeroOrden)
        .map((dia) => ({
          ...dia,
          rangos: items
            .filter((item) => Number(item.diaSemanaId) === Number(dia.id))
            .sort((a, b) => horaDia(a.horaInicio).localeCompare(horaDia(b.horaInicio))),
        })),
    [dias, items],
  );
  const fechasDeSemana = useMemo(
    () => Array.from({ length: 7 }, (_, indice) => sumarDias(desdeFechaISO(inicioSemana), indice)),
    [inicioSemana],
  );
  const fechasEtiqueta = `${formatoFecha(fechasDeSemana[0], { day: "numeric", month: "long" })} – ${formatoFecha(fechasDeSemana[6], { day: "numeric", month: "long", year: "numeric" })}`;
  const fechaActual = desdeFechaISO(fechaSeleccionada);
  const seleccionado = horariosPorDia.find(
    (dia) => Number(dia.numeroOrden) === numeroDia(fechaActual),
  );

  useEffect(() => {
    if (!seleccionado?.id) return undefined;
    let vigente = true;
    obtenerDiaSemana(seleccionado.id)
      .then((detalle) => {
        if (vigente) setDetalleDia({ id: Number(detalle.id), horarios: detalle.horarios || [] });
      })
      .catch(() => {
        if (vigente) setDetalleDia({ id: Number(seleccionado.id), horarios: null });
      });
    return () => {
      vigente = false;
    };
  }, [seleccionado?.id]);

  const rangosDelDia =
    detalleDia?.id === Number(seleccionado?.id) && Array.isArray(detalleDia.horarios)
      ? [...detalleDia.horarios].sort((a, b) =>
          horaDia(a.horaInicio).localeCompare(horaDia(b.horaInicio)),
        )
      : seleccionado?.rangos || [];
  const rangosDisponibles = rangosDelDia.filter((rango) => rango.activo);

  function moverSemana(cantidad) {
    const nuevaSemana = sumarDias(desdeFechaISO(inicioSemana), cantidad * 7);
    const nuevoInicio = fechaISO(nuevaSemana);
    setInicioSemana(nuevoInicio);
    setFechaSeleccionada(nuevoInicio);
  }

  function volverAHoy() {
    setInicioSemana(fechaISO(lunesDe(new Date())));
    setFechaSeleccionada(fechaISO(new Date()));
  }

  async function consultarDetalleHorario(id) {
    setDetalleHorario({ id: Number(id), horario: null, error: "" });
    try {
      const horario = await obtenerHorarioAtencion(id);
      setDetalleHorario({ id: Number(id), horario, error: "" });
    } catch (fallo) {
      setDetalleHorario({
        id: Number(id),
        horario: null,
        error: fallo.response?.data?.message || "No se pudo consultar el horario.",
      });
    }
  }

  return (
    <>
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-14 sm:py-20">
          <p className="eyebrow text-copper-100!">Organiza tu visita</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Horarios de atención
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta los rangos habituales de atención del taller por día y fecha.
          </p>
        </div>
      </section>
      <div className="page-shell">
        <div className="surface-card mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="eyebrow">Semana habitual</p>
            <h2 className="section-title mt-1">Horarios disponibles</h2>
            <p className="mt-1 text-sm text-muted">{fechasEtiqueta}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="button-secondary px-3! py-2! text-sm"
              onClick={() => moverSemana(-1)}
              aria-label="Ver semana anterior"
            >
              ← <span className="hidden sm:inline">Semana anterior</span>
            </button>
            <button
              type="button"
              className="button-secondary px-3! py-2! text-sm"
              onClick={volverAHoy}
            >
              Hoy
            </button>
            <button
              type="button"
              className="button-secondary px-3! py-2! text-sm"
              onClick={() => moverSemana(1)}
              aria-label="Ver semana siguiente"
            >
              <span className="hidden sm:inline">Semana siguiente</span> →
            </button>
          </div>
        </div>
        <ApiError message={error} onRetry={recargar} />
        <ApiError message={errorDias} onRetry={recargarDias} />
        {cargando || cargandoDias ? (
          <PageLoading />
        ) : error && items.length === 0 ? null : errorDias &&
          dias.length === 0 ? null : !dias.length ? (
          <EmptyState>No hay días de atención disponibles en este momento.</EmptyState>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
              {fechasDeSemana.map((fecha) => {
                const horarioDia = horariosPorDia.find(
                  (dia) => Number(dia.numeroOrden) === numeroDia(fecha),
                );
                const rangos = horarioDia?.rangos.filter((rango) => rango.activo) || [];
                const fechaISOActual = fechaISO(fecha);
                const seleccionadoActual = fechaISOActual === fechaSeleccionada;
                const esHoy = fechaISOActual === hoyISO;
                return (
                  <button
                    type="button"
                    key={fechaISOActual}
                    aria-pressed={seleccionadoActual}
                    onClick={() => setFechaSeleccionada(fechaISOActual)}
                    className={`min-h-36 rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${seleccionadoActual ? "border-brand-900 bg-brand-900 text-white shadow-lg" : "border-slate-200 bg-surface text-brand-950 hover:border-brand-700 hover:bg-brand-50"}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold capitalize">{nombreDia(fecha)}</span>
                      {esHoy && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${seleccionadoActual ? "bg-white/15 text-white" : "bg-brand-100 text-brand-900"}`}
                        >
                          Hoy
                        </span>
                      )}
                    </span>
                    <span
                      className={`mt-1 block text-sm ${seleccionadoActual ? "text-white/75" : "text-muted"}`}
                    >
                      {formatoFecha(fecha, { day: "numeric", month: "short" })}
                    </span>
                    <span className="mt-3 block space-y-1">
                      {rangos.length ? (
                        rangos.map((rango) => (
                          <span
                            key={rango.id}
                            className={`block rounded-md px-2 py-1 text-xs font-medium ${seleccionadoActual ? "bg-white/10 text-white" : "bg-brand-50 text-brand-800"}`}
                          >
                            {horaDia(rango.horaInicio)} – {horaDia(rango.horaFin)}
                          </span>
                        ))
                      ) : (
                        <span
                          className={`block text-xs ${seleccionadoActual ? "text-white/75" : "text-muted"}`}
                        >
                          Cerrado
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            {seleccionado && (
              <section
                aria-live="polite"
                className="surface-card mt-6 grid gap-6 p-5 md:grid-cols-[.8fr_1.2fr] md:p-7"
              >
                <div>
                  <p className="eyebrow">Detalle del día</p>
                  <h2 className="mt-2 text-3xl font-bold capitalize text-brand-950">
                    {nombreDia(fechaActual)}{" "}
                    {formatoFecha(fechaActual, { day: "numeric", month: "long" })}
                  </h2>
                  <p className="section-copy mt-3">Horario habitual de atención para esta fecha.</p>
                  <span
                    className={`mt-5 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${rangosDisponibles.length ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}
                  >
                    {rangosDisponibles.length ? "Atención disponible" : "Cerrado"}
                  </span>
                </div>
                <div>
                  <h3 className="mb-3 text-lg font-bold text-brand-950">Rangos de atención</h3>
                  {rangosDisponibles.length ? (
                    <ol className="space-y-3">
                      {rangosDisponibles.map((rango) => (
                        <li key={rango.id} className="rounded-xl bg-brand-50 px-4 py-3">
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-semibold text-brand-950">
                              {horaDia(rango.horaInicio)} – {horaDia(rango.horaFin)}
                            </span>
                            <span className="status-pill">Horario abierto</span>
                          </div>
                          <button
                            type="button"
                            aria-expanded={detalleHorario.id === Number(rango.id)}
                            onClick={() => consultarDetalleHorario(rango.id)}
                            className="mt-2 min-h-10 text-sm font-semibold text-brand-800 underline"
                          >
                            {detalleHorario.id === Number(rango.id)
                              ? "Actualizar detalle"
                              : "Ver detalle"}
                          </button>
                          {detalleHorario.id === Number(rango.id) && (
                            <div className="mt-2 border-t border-brand-100 pt-2 text-sm">
                              <ApiError message={detalleHorario.error} />
                              {detalleHorario.horario && (
                                <p role="status">
                                  {detalleHorario.horario.diaSemana?.nombre || seleccionado.nombre}:{" "}
                                  {horaDia(detalleHorario.horario.horaInicio)} –{" "}
                                  {horaDia(detalleHorario.horario.horaFin)} ·{" "}
                                  {detalleHorario.horario.activo ? "Activo" : "Inactivo"}
                                </p>
                              )}
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <EmptyState>No hay horarios de atención para este día.</EmptyState>
                  )}
                  <p className="mt-4 text-sm text-muted">
                    Las horas se muestran en formato de 24 horas. La disponibilidad de una cita se
                    confirma al solicitarla.
                  </p>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}

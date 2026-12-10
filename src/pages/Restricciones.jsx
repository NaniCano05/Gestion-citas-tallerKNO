import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, EmptyState, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import useAuth from "../hooks/useAuth";
import { listarRestriccionesHorario } from "../services/horarioService";
import { obtenerRol } from "../utils/auth";

function fechaLegible(fecha) {
  if (!fecha) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-CR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${String(fecha).slice(0, 10)}T00:00:00Z`));
}

export default function Restricciones() {
  const { usuario } = useAuth();
  const esAdmin = obtenerRol(usuario) === "Administrador";
  const { items, cargando, error, recargar } = useApiList(listarRestriccionesHorario);
  const [busqueda, setBusqueda] = useState("");

  const restricciones = useMemo(
    () =>
      [...items]
        .filter((item) => esAdmin || item.activo === true)
        .filter((item) =>
          `${item.motivo || ""} ${item.empleado?.usuario?.nombre || ""} ${item.tipoRestriccion?.nombre || ""} ${item.fecha || ""}`
            .toLocaleLowerCase()
            .includes(busqueda.toLocaleLowerCase()),
        )
        .sort(
          (a, b) =>
            a.fecha.localeCompare(b.fecha) ||
            (a.horaInicio || "").localeCompare(b.horaInicio || ""),
        ),
    [items, busqueda, esAdmin],
  );

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Excepciones de agenda</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Restricciones de horario
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta cierres del establecimiento y bloqueos individuales, considerados al revisar la
            disponibilidad.
          </p>
        </div>
      </section>

      <div className="page-shell">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Registros</p>
            <h2 className="section-title mt-2">Cierres y bloqueos</h2>
          </div>
          <label className="w-full max-w-md">
            <span className="mb-1 block text-sm font-semibold">
              Buscar por fecha, motivo, tipo o empleado
            </span>
            <input
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              className="field-control"
            />
          </label>
        </div>

        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <PageLoading />
        ) : error && items.length === 0 ? null : restricciones.length === 0 ? (
          <EmptyState>No hay restricciones que coincidan con la búsqueda.</EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {restricciones.map((item) => {
              const aplicaA = item.empleado
                ? [item.empleado.usuario?.nombre, item.empleado.usuario?.primerApellido]
                    .filter(Boolean)
                    .join(" ")
                : "Todo el establecimiento";
              return (
                <article key={item.id} className="surface-card min-w-0 p-5 sm:p-6">
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">{item.tipoRestriccion?.nombre || "Restricción"}</p>
                      <h3 className="mt-1 text-xl font-bold text-brand-950">
                        {fechaLegible(item.fecha)}
                      </h3>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${item.activo ? "bg-amber-100 text-amber-950" : "bg-slate-100 text-slate-700"}`}
                    >
                      {item.activo ? "Activa" : "Inactiva"}
                    </span>
                  </header>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-brand-50 p-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Aplica a
                      </dt>
                      <dd className="mt-1 font-semibold text-brand-950">{aplicaA}</dd>
                    </div>
                    <div className="rounded-lg bg-brand-50 p-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Horario
                      </dt>
                      <dd className="mt-1 font-semibold text-brand-950">
                        {item.todoElDia
                          ? "Todo el día"
                          : `${item.horaInicio || "—"} – ${item.horaFin || "—"}`}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Motivo
                      </dt>
                      <dd className="mt-1 whitespace-pre-wrap text-brand-950">
                        {item.motivo || "Sin motivo"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
                    <Link
                      to={`/restricciones/${item.id}`}
                      className="font-semibold text-brand-800 no-underline hover:underline"
                    >
                      Ver detalle →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

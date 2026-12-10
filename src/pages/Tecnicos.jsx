import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, EmptyState, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import { listarEmpleadosActivos } from "../services/empleadoService";

function nombreCompleto(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

export default function Tecnicos() {
  const { items, cargando, error, recargar } = useApiList(listarEmpleadosActivos);
  const [busqueda, setBusqueda] = useState("");
  const [especialidad, setEspecialidad] = useState("todas");
  const especialidades = useMemo(
    () =>
      [
        ...new Map(
          items
            .filter((item) => item.activo)
            .map((item) => [item.especialidad?.id, item.especialidad?.nombre])
            .filter(([id]) => id),
        ).entries(),
      ].sort((a, b) => a[1].localeCompare(b[1], "es")),
    [items],
  );
  const tecnicos = useMemo(
    () =>
      items
        .filter((item) => item.activo && item.usuario?.activo)
        .filter(
          (item) => especialidad === "todas" || String(item.especialidad?.id) === especialidad,
        )
        .filter((item) =>
          `${nombreCompleto(item.usuario)} ${item.codigoEmpleado} ${item.especialidad?.nombre || ""} ${(item.servicios || []).map((servicio) => servicio.nombre).join(" ")}`
            .toLocaleLowerCase()
            .includes(busqueda.toLocaleLowerCase()),
        )
        .sort((a, b) => nombreCompleto(a.usuario).localeCompare(nombreCompleto(b.usuario), "es")),
    [items, busqueda, especialidad],
  );

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto flex w-[min(100%-2rem,80rem)] flex-col justify-between gap-6 py-14 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-copper-100!">Nuestro equipo</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Técnicos del taller
            </h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-white/75">
              Consulta las especialidades y los servicios que atiende el personal activo.
            </p>
          </div>
          <Link
            className="button-secondary border-white/25! bg-surface/10! text-white! no-underline hover:bg-surface/20!"
            to="/horarios"
          >
            Ver horarios →
          </Link>
        </div>
      </section>
      <div className="page-shell">
        <div className="surface-card mb-7 grid gap-4 p-4">
          <label>
            <span className="mb-1 block text-sm font-semibold">Buscar técnico o servicio</span>
            <input
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Nombre, código o servicio"
              className="field-control"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por especialidad">
            <button
              type="button"
              aria-pressed={especialidad === "todas"}
              onClick={() => setEspecialidad("todas")}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${especialidad === "todas" ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300 bg-surface text-brand-900 hover:bg-brand-50"}`}
            >
              Todas
            </button>
            {especialidades.map(([id, nombre]) => {
              const seleccionada = especialidad === String(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={seleccionada}
                  onClick={() => setEspecialidad(String(id))}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${seleccionada ? "border-brand-800 bg-brand-800 text-white" : "border-slate-300 bg-surface text-brand-900 hover:bg-brand-50"}`}
                >
                  {nombre}
                </button>
              );
            })}
          </div>
        </div>
        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <PageLoading />
        ) : error && items.length === 0 ? null : tecnicos.length === 0 ? (
          <EmptyState>No hay técnicos activos que coincidan con los filtros.</EmptyState>
        ) : (
          <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {tecnicos.map((tecnico, index) => {
              const nombre = nombreCompleto(tecnico.usuario);
              const iniciales = nombre
                .split(" ")
                .slice(0, 2)
                .map((parte) => parte[0])
                .join("")
                .toUpperCase();
              return (
                <article
                  key={tecnico.id}
                  className="surface-card flex h-full flex-col overflow-hidden"
                >
                  <div className={`h-2 ${index % 2 ? "bg-copper-600" : "bg-brand-700"}`} />
                  <div className="relative grid h-52 shrink-0 place-items-center overflow-hidden bg-brand-50 text-3xl font-bold text-brand-800">
                    <span aria-hidden="true">{iniciales}</span>
                    <img
                      src={`/images/empleados/${encodeURIComponent(tecnico.codigoEmpleado)}.png`}
                      alt={`Foto de ${nombre}`}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-[center_12%]"
                      onError={(event) => event.currentTarget.remove()}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="min-w-0">
                      <span className="eyebrow">{tecnico.especialidad?.nombre || "Técnico"}</span>
                      <h2 className="mt-1 text-xl font-bold text-brand-950">{nombre}</h2>
                      <p className="mt-1 text-sm text-muted">{tecnico.codigoEmpleado}</p>
                    </div>
                    <p className="mt-5 min-h-12 flex-1 text-sm leading-relaxed text-muted">
                      {tecnico.descripcion || "Personal técnico del taller."}
                    </p>
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-sm font-semibold text-brand-950">Servicios que atiende</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(tecnico.servicios || [])
                          .filter((servicio) => servicio.activo)
                          .map((servicio) => (
                            <span key={servicio.id} className="status-pill">
                              {servicio.nombre}
                            </span>
                          ))}
                      </div>
                      <p className="mt-4 text-xs text-muted">
                        Citas asignadas: {tecnico._count?.citas ?? 0}
                      </p>
                    </div>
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

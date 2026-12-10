import { Link, useLocation } from "react-router-dom";
import logoKno from "../assets/brand/logo-kno.jpg";
import { ApiError, EmptyState } from "../components/ApiMessage";
import ServicioCard from "../components/ServicioCard";
import useApiList from "../hooks/useApiList";
import { listarServiciosActivos, tieneImagenServicio } from "../services/servicioService";
import useAuth from "../hooks/useAuth";
import { obtenerRol } from "../utils/auth";

function CatalogoCargando() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      role="status"
      aria-label="Cargando servicios"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <article
          key={index}
          aria-hidden="true"
          className="flex min-h-[25rem] flex-col overflow-hidden rounded-lg border border-slate-200 bg-surface"
        >
          <div className="h-32 shrink-0 animate-pulse bg-slate-200 sm:h-36" />
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex justify-between gap-3">
              <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-14 animate-pulse rounded-full bg-slate-200" />
            </div>
            <div className="h-6 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="min-h-12 space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="mt-auto flex items-end justify-between border-t border-slate-200 pt-4">
              <div className="space-y-2">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="h-11 w-28 animate-pulse rounded-full bg-slate-200" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Inicio() {
  const location = useLocation();
  const { usuario } = useAuth();
  const { items: servicios, cargando, error, recargar } = useApiList(listarServiciosActivos);
  const serviciosConImagen = servicios.filter(tieneImagenServicio);
  const destacados = [...serviciosConImagen]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, 3);
  const especialidades = new Map(
    servicios.map((servicio) => [Number(servicio.especialidadId), servicio.especialidad?.nombre]),
  );

  return (
    <>
      {location.state?.mensaje && (
        <div className="page-shell pb-0">
          <p
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-900"
          >
            {location.state.mensaje}
          </p>
        </div>
      )}
      <section className="bg-brand-950 text-white">
        <div className="mx-auto grid w-[min(100%-2rem,80rem)] items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-12 lg:py-16">
          <div className="py-2">
            <p className="eyebrow text-brand-100!">Taller Automotriz KNO · Alajuela, Costa Rica</p>
            <h1 className="display-title mt-5 max-w-2xl text-4xl leading-[1.04] sm:text-6xl">
              Revisamos.
              <br />
              Reparamos.
              <br />
              <span className="text-brand-500">Te explicamos.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Servicios por especialidad, precios base claros y horarios visibles antes de reservar.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/servicios"
                className="button-primary bg-brand-600! no-underline hover:bg-brand-800!"
              >
                Ver servicios <span aria-hidden="true">↗</span>
              </Link>
              <Link
                to="/horarios"
                className="inline-flex min-h-11 items-center border-b border-white/45 px-1 font-semibold text-white no-underline transition hover:border-brand-500 hover:text-brand-500"
              >
                Horarios y atención{" "}
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>
            </div>
          </div>
          <figure className="min-w-0">
            <div className="grid aspect-[3/2] place-items-center border border-white/15 bg-brand-900 p-5">
              <img
                src={logoKno}
                alt="Logo de Taller Automotriz KNO"
                className="h-full w-full object-contain"
                width="900"
                height="600"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-3 text-xs font-semibold uppercase tracking-[.14em] text-white/65">
              <span>Servicio automotriz</span>
              <span>Alajuela · Costa Rica</span>
            </figcaption>
            <div className="mt-5 grid grid-cols-2 border-y border-white/20">
              <div className="py-3 pr-4">
                <span className="block text-2xl font-extrabold text-white sm:text-3xl">
                  {cargando || error ? "—" : serviciosConImagen.length}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-white/65">
                  Servicios activos
                </span>
              </div>
            </div>
          </figure>
        </div>
      </section>

      <section className="page-shell">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-slate-300 pb-5">
          <div>
            <p className="eyebrow">Catálogo KNO</p>
            <h2 className="section-title mt-2">Servicios para tu vehículo</h2>
            <p className="section-copy mt-2 max-w-2xl">
              Conoce qué hacemos, cuánto tarda y cuál es el precio base.
            </p>
          </div>
          <Link
            to="/servicios"
            className="inline-flex min-h-11 items-center gap-2 border-b-2 border-brand-700 font-bold text-brand-800 no-underline hover:text-brand-700"
          >
            {error
              ? "Ver catálogo"
              : cargando
                ? "Cargando catálogo…"
                : "Ver los " + serviciosConImagen.length + " servicios"}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <CatalogoCargando />
        ) : error && servicios.length === 0 ? null : destacados.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {destacados.map((servicio, index) => (
              <ServicioCard
                key={servicio.id}
                servicio={servicio}
                especialidad={
                  servicio.especialidad?.nombre ||
                  especialidades.get(Number(servicio.especialidadId))
                }
                destacado={index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState>No hay servicios activos disponibles en el catálogo.</EmptyState>
        )}
      </section>

      <section className="border-y border-slate-300 bg-surface">
        <nav
          aria-label="Accesos rápidos"
          className="mx-auto grid w-[min(100%-2rem,80rem)] sm:grid-cols-2"
        >
          {[
            {
              title: "Consulta los horarios",
              href: "/horarios",
              hint: "Atención de lunes a domingo",
            },
            ...(usuario
              ? [
                  {
                    title:
                      obtenerRol(usuario) === "Cliente"
                        ? "Consulta tus citas"
                        : "Gestiona las citas",
                    href: "/citas",
                    hint:
                      obtenerRol(usuario) === "Cliente"
                        ? "Revisa el estado de tus citas"
                        : "Consulta la agenda y disponibilidad",
                  },
                ]
              : []),
          ].map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group flex min-h-24 items-center justify-between gap-3 border-b border-slate-200 py-4 text-brand-950 no-underline sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0"
            >
              <span>
                <span className="block font-bold group-hover:text-brand-800">{item.title}</span>
                <span className="mt-1 block text-sm text-muted">{item.hint}</span>
              </span>
              <span
                aria-hidden="true"
                className="text-xl text-brand-700 transition-transform group-hover:translate-x-1"
              >
                ↗
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </>
  );
}

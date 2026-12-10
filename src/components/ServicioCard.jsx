import { Link } from "react-router-dom";
import { Badge } from "./ui/badge";
import { obtenerUrlImagen } from "../services/servicioService";
import { formatoDuracion, formatoMoneda } from "../utils/format";
import useAuth from "../hooks/useAuth";
import { obtenerRol } from "../utils/auth";

export default function ServicioCard({ servicio, especialidad, destacado = false }) {
  const { usuario } = useAuth();
  const puedeCrearCita = ["Administrador", "Empleado"].includes(obtenerRol(usuario));
  const imagen = obtenerUrlImagen(servicio);

  return (
    <article
      className={`group flex h-full min-h-[25rem] flex-col overflow-hidden rounded-lg border border-t-4 bg-surface transition-colors hover:border-brand-700 ${destacado ? "border-t-brand-700" : "border-t-slate-300"}`}
    >
      {imagen ? (
        <img
          src={imagen}
          alt={`Imagen representativa: ${servicio.nombre}`}
          loading="lazy"
          decoding="async"
          className="h-32 w-full bg-slate-100 object-cover sm:h-36"
        />
      ) : (
        <div aria-hidden="true" className="h-32 w-full bg-slate-100 sm:h-36" />
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
          <span className="eyebrow">{especialidad || "Servicio automotriz"}</span>
          <Badge variant={servicio.activo === false ? "muted" : "success"}>
            {servicio.activo === false ? "Inactivo" : "Activo"}
          </Badge>
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-14 text-lg font-bold text-brand-950">
          {servicio.nombre}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-relaxed text-muted">
          {servicio.descripcion}
        </p>
        <p className="mt-2 text-sm text-muted">
          Duración: {formatoDuracion(servicio.duracionMinutos)}
        </p>
        <div className="mt-auto flex min-h-20 flex-wrap items-end justify-between gap-3 border-t border-slate-200 pt-4">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-muted">
              Precio base
            </span>
            <span className="text-base font-extrabold text-brand-950 sm:text-lg">
              {formatoMoneda(servicio.precioBase)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/servicios/${servicio.id}`}
              className="button-secondary px-3! py-2! text-sm no-underline"
            >
              Detalles
            </Link>
            {servicio.activo === false ? (
              <span className="self-center text-sm font-medium text-muted">No disponible</span>
            ) : (
              puedeCrearCita && (
                <Link to="/citas" className="button-primary px-3! py-2! text-sm no-underline">
                  Crear cita
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

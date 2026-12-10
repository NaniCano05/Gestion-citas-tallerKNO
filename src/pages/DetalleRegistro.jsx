import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, PageLoading } from "../components/ApiMessage";
import { obtenerAdicional } from "../services/adicionalService";
import { obtenerCita } from "../services/citaService";
import { consultarAgendaOperativaEmpleado, obtenerEmpleado } from "../services/empleadoService";
import { obtenerRestriccionHorario } from "../services/horarioService";
import {
  obtenerServicio,
  obtenerUrlImagen,
  tieneImagenServicio,
} from "../services/servicioService";
import { formatoDuracion, formatoMoneda } from "../utils/format";
import useAuth from "../hooks/useAuth";
import { obtenerRol, puedeConsultarRegistro } from "../utils/auth";

const CONFIGURACION = {
  servicio: {
    titulo: "Detalle del servicio",
    volver: "/servicios",
    obtener: obtenerServicio,
  },
  adicional: {
    titulo: "Detalle del adicional",
    volver: "/adicionales",
    obtener: obtenerAdicional,
  },
  empleado: {
    titulo: "Detalle del empleado",
    volver: "/empleados",
    obtener: obtenerEmpleado,
  },
  restriccion: {
    titulo: "Detalle de la restricción",
    volver: "/restricciones",
    obtener: obtenerRestriccionHorario,
  },
  cita: {
    titulo: "Detalle de la cita",
    volver: "/citas",
    obtener: obtenerCita,
  },
};

const nombreUsuario = (usuario) =>
  [usuario?.nombre, usuario?.primerApellido, usuario?.segundoApellido].filter(Boolean).join(" ") ||
  "—";
const fechaLegible = (valor) =>
  valor
    ? new Intl.DateTimeFormat("es-CR", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(`${String(valor).slice(0, 10)}T00:00:00Z`))
    : "—";
const horaLegible = (valor) => {
  if (!valor) return "—";
  const texto = String(valor);
  return texto.includes("T") ? new Date(texto).toISOString().slice(11, 16) : texto.slice(0, 5);
};
const fechaActual = () => {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
};

function filasDetalle(tipo, registro) {
  const activo = registro.activo ? "Activo" : "Inactivo";
  if (tipo === "servicio")
    return [
      ["Descripción", registro.descripcion || "—"],
      ["Especialidad", registro.especialidad?.nombre || "—"],
      ["Precio base", formatoMoneda(registro.precioBase)],
      ["Duración", formatoDuracion(registro.duracionMinutos)],
      ["Estado", activo],
    ];
  if (tipo === "adicional")
    return [
      ["Descripción", registro.descripcion || "—"],
      ["Precio", formatoMoneda(registro.precio)],
      ["Estado", activo],
    ];
  if (tipo === "empleado")
    return [
      ["Nombre", nombreUsuario(registro.usuario)],
      ["Correo", registro.usuario?.correo || "—"],
      ["Código de empleado", registro.codigoEmpleado || "—"],
      ["Especialidad", registro.especialidad?.nombre || "—"],
      [
        "Servicios asignados",
        registro.servicios?.map((servicio) => servicio.nombre).join(", ") ||
          "Sin servicios asignados",
      ],
      ["Citas asignadas", registro._count?.citas ?? registro.citas?.length ?? 0],
      [
        "Restricciones registradas",
        registro.restricciones?.length
          ? registro.restricciones
              .map((item) => {
                const fecha = fechaLegible(item.fecha);
                const horario = item.todoElDia
                  ? "todo el día"
                  : `${horaLegible(item.horaInicio)}–${horaLegible(item.horaFin)}`;
                return `${fecha}, ${horario}: ${item.motivo || "Sin motivo"} (${item.activo ? "Activa" : "Inactiva"})`;
              })
              .join("; ")
          : "Sin restricciones registradas",
      ],
      ["Estado", activo],
    ];
  if (tipo === "restriccion")
    return [
      ["Fecha", fechaLegible(registro.fecha)],
      [
        "Aplica a",
        registro.empleado ? nombreUsuario(registro.empleado.usuario) : "Todo el establecimiento",
      ],
      ["Tipo", registro.tipoRestriccion?.nombre || "—"],
      [
        "Horario",
        registro.todoElDia
          ? "Todo el día"
          : `${horaLegible(registro.horaInicio)} – ${horaLegible(registro.horaFin)}`,
      ],
      ["Motivo", registro.motivo || "—"],
      ["Estado", registro.activo ? "Activa" : "Inactiva"],
    ];
  return [
    ["Cliente", nombreUsuario(registro.cliente)],
    ["Empleado", nombreUsuario(registro.empleado?.usuario)],
    ["Servicio", registro.servicio?.nombre || "—"],
    ["Fecha", fechaLegible(registro.fecha)],
    ["Horario", `${horaLegible(registro.horaInicio)} – ${horaLegible(registro.horaFin)}`],
    ["Estado", registro.estadoCita?.nombre || "—"],
    ["Precio del servicio", formatoMoneda(registro.precioServicio)],
    [
      "Adicionales",
      registro.adicionales
        ?.map((item) => `${item.nombre} (${formatoMoneda(item.precio)})`)
        .join(", ") || "Ninguno",
    ],
    ["Costo total", formatoMoneda(registro.costoTotal)],
    ["Duración", formatoDuracion(registro.duracionMinutos)],
    ["Observaciones", registro.observaciones || "—"],
    ["Motivo de cancelación", registro.motivoCancelacion || "—"],
  ];
}

export default function DetalleRegistro({ tipo }) {
  const { id } = useParams();
  const { usuario } = useAuth();
  const config = CONFIGURACION[tipo];
  const [respuesta, setRespuesta] = useState(null);
  const [fechaAgenda, setFechaAgenda] = useState(fechaActual);
  const [respuestaAgenda, setRespuestaAgenda] = useState(null);
  const clave = `${tipo}-${id}`;
  const claveAgenda = `${tipo}-${id}-${fechaAgenda}`;
  const accesoEmpleadoDenegado =
    tipo === "empleado" &&
    obtenerRol(usuario) === "Empleado" &&
    Number(usuario?.empleado?.id) !== Number(id);

  useEffect(() => {
    if (accesoEmpleadoDenegado) return undefined;
    let vigente = true;
    config
      .obtener(id)
      .then((registro) => {
        if (vigente) setRespuesta({ clave, registro, error: "" });
      })
      .catch((fallo) => {
        if (vigente)
          setRespuesta({
            clave,
            registro: null,
            error: fallo.response?.data?.message || "No se pudo cargar el detalle.",
          });
      });
    return () => {
      vigente = false;
    };
  }, [config, id, clave, accesoEmpleadoDenegado]);

  const puedeVerAgendaEmpleado =
    obtenerRol(usuario) === "Administrador" || Number(usuario?.empleado?.id) === Number(id);

  useEffect(() => {
    if (tipo !== "empleado" || !id || !fechaAgenda || !puedeVerAgendaEmpleado) return undefined;
    let vigente = true;
    consultarAgendaOperativaEmpleado(id, fechaAgenda)
      .then((agenda) => {
        if (!vigente) return;
        setRespuestaAgenda({ clave: claveAgenda, agenda, error: "" });
      })
      .catch((fallo) => {
        if (!vigente) return;
        setRespuestaAgenda({
          clave: claveAgenda,
          agenda: null,
          error: fallo.response?.data?.message || "No se pudo cargar la agenda del empleado.",
        });
      });
    return () => {
      vigente = false;
    };
  }, [tipo, id, fechaAgenda, puedeVerAgendaEmpleado, claveAgenda]);

  const agendaVigente = respuestaAgenda?.clave === claveAgenda;
  const agendaEmpleado = agendaVigente ? respuestaAgenda.agenda : null;

  const cargando = !accesoEmpleadoDenegado && respuesta?.clave !== clave;
  const registro = cargando ? null : respuesta?.registro;
  const rutaVolver =
    tipo === "empleado" && obtenerRol(usuario) === "Empleado" ? "/citas" : config.volver;
  const textoVolver =
    tipo === "empleado" && obtenerRol(usuario) === "Empleado"
      ? "Volver a mis citas"
      : "Volver al listado";
  const servicioEnCatalogo = tipo !== "servicio" || tieneImagenServicio(registro);
  const puedeConsultar =
    registro && servicioEnCatalogo ? puedeConsultarRegistro(tipo, registro, usuario) : false;
  const error = accesoEmpleadoDenegado
    ? "Solo puedes consultar tu propia ficha de empleado."
    : cargando
      ? ""
      : respuesta.error ||
        (registro && !servicioEnCatalogo
          ? "Este servicio no forma parte del catálogo disponible."
          : "") ||
        (registro && !puedeConsultar ? "No tienes permiso para consultar este registro." : "");

  return (
    <section className="page-shell max-w-4xl">
      <Link to={rutaVolver} className="font-semibold text-brand-800 no-underline hover:underline">
        ← {textoVolver}
      </Link>
      <section className="surface-card mt-5 overflow-hidden">
        <header className="bg-brand-950 px-6 py-8 text-white sm:px-8">
          <h1 className="mt-2 text-3xl font-bold">{config.titulo}</h1>
          {registro?.nombre && <p className="mt-2 text-lg text-white/75">{registro.nombre}</p>}
        </header>
        <div className="p-6 sm:p-8">
          <ApiError message={error} />
          {cargando ? (
            <PageLoading />
          ) : (
            registro &&
            puedeConsultar && (
              <>
                {tipo === "servicio" && obtenerUrlImagen(registro) && (
                  <img
                    src={obtenerUrlImagen(registro)}
                    alt={`Imagen representativa: ${registro.nombre}`}
                    className="mb-6 max-h-80 w-full rounded-xl bg-slate-950 object-contain"
                  />
                )}
                <dl className="grid gap-4 sm:grid-cols-2">
                  {filasDetalle(tipo, registro).map(([etiqueta, valor]) => (
                    <div key={etiqueta} className="rounded-xl bg-brand-50 p-4">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {etiqueta}
                      </dt>
                      <dd className="mt-1 whitespace-pre-wrap font-medium text-brand-950">
                        {valor}
                      </dd>
                    </div>
                  ))}
                </dl>
                {tipo === "empleado" && puedeVerAgendaEmpleado && (
                  <section className="mt-8 border-t border-slate-200 pt-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="eyebrow">Agenda operativa</p>
                        <h2 className="mt-1 text-xl font-bold text-brand-950">
                          Citas y restricciones del día
                        </h2>
                      </div>
                      <label className="text-sm font-semibold">
                        Fecha
                        <input
                          type="date"
                          value={fechaAgenda}
                          onChange={(evento) => setFechaAgenda(evento.target.value)}
                          className="field-control mt-1"
                        />
                      </label>
                    </div>
                    <ApiError message={agendaVigente ? respuestaAgenda.error : ""} />
                    {!agendaVigente ? (
                      <PageLoading />
                    ) : agendaEmpleado ? (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <section className="rounded-xl bg-brand-50 p-4">
                          <h3 className="font-bold text-brand-950">
                            Citas ({agendaEmpleado.citas?.length || 0})
                          </h3>
                          {agendaEmpleado.citas?.length ? (
                            <ul className="mt-3 space-y-2">
                              {agendaEmpleado.citas.map((cita) => (
                                <li key={cita.id} className="rounded-lg bg-white p-3 text-sm">
                                  <p className="font-semibold text-brand-950">
                                    {horaLegible(cita.horaInicio)} – {horaLegible(cita.horaFin)} ·{" "}
                                    {cita.servicio?.nombre || "Servicio"}
                                  </p>
                                  <p className="mt-1 text-muted">
                                    {nombreUsuario(cita.cliente)} ·{" "}
                                    {cita.estadoCita?.nombre || "Estado sin indicar"}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-sm text-muted">No hay citas para esta fecha.</p>
                          )}
                        </section>
                        <section className="rounded-xl bg-brand-50 p-4">
                          <h3 className="font-bold text-brand-950">
                            Restricciones ({agendaEmpleado.restricciones?.length || 0})
                          </h3>
                          {agendaEmpleado.restricciones?.length ? (
                            <ul className="mt-3 space-y-2">
                              {agendaEmpleado.restricciones.map((restriccion) => (
                                <li
                                  key={restriccion.id}
                                  className="rounded-lg bg-white p-3 text-sm"
                                >
                                  <p className="font-semibold text-brand-950">
                                    {restriccion.todoElDia
                                      ? "Todo el día"
                                      : `${horaLegible(restriccion.horaInicio)} – ${horaLegible(restriccion.horaFin)}`}
                                  </p>
                                  <p className="mt-1 text-muted">
                                    {restriccion.tipoRestriccion?.nombre || "Restricción"} ·{" "}
                                    {restriccion.motivo || "Sin motivo indicado"}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-sm text-muted">
                              No hay restricciones para esta fecha.
                            </p>
                          )}
                        </section>
                      </div>
                    ) : null}
                  </section>
                )}
              </>
            )
          )}
        </div>
      </section>
    </section>
  );
}

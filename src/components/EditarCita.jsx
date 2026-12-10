import { useEffect, useMemo, useState } from "react";
import { actualizarCita, consultarDisponibilidad } from "../services/citaService";
import { listarAdicionalesActivos } from "../services/adicionalService";
import { listarClientes } from "../services/clienteService";
import { listarEmpleadosActivos } from "../services/empleadoService";
import { listarServiciosActivos } from "../services/servicioService";
import useAgendaEmpleado from "../hooks/useAgendaEmpleado";
import { obtenerMensajeError } from "../utils/auth";
import { fechaLocalISO, formatoDuracion, formatoMoneda } from "../utils/format";
import { generarHorasDisponibles } from "../utils/availability";
import { citaSolicitudSchema } from "../validation/schemas";
import { ApiError, FieldError, PageLoading } from "./ApiMessage";
import AgendaEmpleadoPanel from "./AgendaEmpleadoPanel";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Form } from "./ui/form";

const valorId = (valor) => String(valor ?? "");

function sumarMinutos(hora, cantidad) {
  if (!hora || !Number.isInteger(cantidad)) return "";
  const [horas, minutos] = hora.split(":").map(Number);
  const total = horas * 60 + minutos + cantidad;
  if (total < 0 || total >= 1440) return "";
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function nombreCliente(cliente = {}) {
  return [cliente.nombre, cliente.primerApellido, cliente.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

export default function EditarCita({ cita, alGuardar }) {
  const [formulario, setFormulario] = useState(() => ({
    clienteId: valorId(cita.clienteId ?? cita.cliente?.id),
    servicioId: valorId(cita.servicioId ?? cita.servicio?.id),
    empleadoId: valorId(cita.empleadoId ?? cita.empleado?.id),
    fecha: String(cita.fecha || "").slice(0, 10),
    horaInicio: String(cita.horaInicio || "").slice(0, 5),
    adicionalIds: (cita.adicionales || []).map((item) => valorId(item.id)),
    observaciones: cita.observaciones || "",
  }));
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [adicionales, setAdicionales] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [cargandoEmpleados, setCargandoEmpleados] = useState(
    Boolean(cita.servicioId ?? cita.servicio?.id),
  );
  const [errorCatalogos, setErrorCatalogos] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const servicio =
    servicios.find((item) => Number(item.id) === Number(formulario.servicioId)) ||
    (Number(cita.servicio?.id) === Number(formulario.servicioId) ? cita.servicio : null);
  const duracionMinutos = Number(servicio?.duracionMinutos ?? cita.duracionMinutos ?? 0);
  const horaFin = sumarMinutos(formulario.horaInicio, duracionMinutos);
  const servicioBase = Number(servicio?.precioBase ?? cita.precioServicio ?? 0);
  const idsAdicionales = useMemo(() => new Set(formulario.adicionalIds), [formulario.adicionalIds]);
  const adicionalesEditables = useMemo(() => {
    const actuales = cita.adicionales || [];
    const porId = new Map(adicionales.map((item) => [String(item.id), item]));
    actuales.forEach((item) => {
      if (!porId.has(String(item.id))) porId.set(String(item.id), item);
    });
    return [...porId.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }, [adicionales, cita.adicionales]);
  const seleccionados = adicionalesEditables.filter((item) => idsAdicionales.has(String(item.id)));
  const inactivoSeleccionado = seleccionados.some((item) => item.activo === false);
  const costoAdicionales =
    Math.round(
      (seleccionados.reduce((suma, item) => suma + Number(item.precio || 0), 0) + Number.EPSILON) *
        100,
    ) / 100;
  const costoTotal = Math.round((servicioBase + costoAdicionales + Number.EPSILON) * 100) / 100;
  const clienteElegido =
    clientes.find((item) => Number(item.id) === Number(formulario.clienteId)) ||
    (Number(cita.cliente?.id) === Number(formulario.clienteId) ? cita.cliente : null);
  const empleadoElegido =
    empleados.find((item) => Number(item.id) === Number(formulario.empleadoId)) ||
    (Number(cita.empleado?.id) === Number(formulario.empleadoId) ? cita.empleado : null);
  const {
    agenda,
    cargando: cargandoAgenda,
    error: errorAgenda,
  } = useAgendaEmpleado(formulario.empleadoId, formulario.fecha);
  const horasDisponibles = useMemo(
    () => generarHorasDisponibles(agenda, duracionMinutos, formulario.servicioId, cita.id),
    [agenda, duracionMinutos, formulario.servicioId, cita.id],
  );

  useEffect(() => {
    let vigente = true;
    Promise.all([listarClientes(), listarServiciosActivos(), listarAdicionalesActivos()])
      .then(([listaClientes, listaServicios, listaAdicionales]) => {
        if (!vigente) return;
        setClientes(listaClientes.filter((item) => item.activo));
        const serviciosDisponibles = listaServicios.filter((item) => item.activo !== false);
        if (
          cita.servicio &&
          !serviciosDisponibles.some((item) => Number(item.id) === Number(cita.servicio.id))
        ) {
          serviciosDisponibles.push(cita.servicio);
        }
        setServicios(serviciosDisponibles);
        setAdicionales(listaAdicionales.filter((item) => item.activo !== false));
      })
      .catch((fallo) => {
        if (vigente) setErrorCatalogos(obtenerMensajeError(fallo));
      })
      .finally(() => {
        if (vigente) setCargandoCatalogos(false);
      });
    return () => {
      vigente = false;
    };
  }, [cita.servicio]);

  useEffect(() => {
    if (!formulario.servicioId) return undefined;
    let vigente = true;
    listarEmpleadosActivos(Number(formulario.servicioId))
      .then((lista) => {
        if (!vigente) return;
        const opciones = [...lista];
        const empleadoActual = cita.empleado;
        if (
          empleadoActual?.activo !== false &&
          empleadoActual?.id &&
          !opciones.some((item) => Number(item.id) === Number(empleadoActual.id))
        ) {
          opciones.push(empleadoActual);
        }
        setEmpleados(opciones);
      })
      .catch((fallo) => {
        if (vigente) setErrorCatalogos(obtenerMensajeError(fallo));
      })
      .finally(() => {
        if (vigente) setCargandoEmpleados(false);
      });
    return () => {
      vigente = false;
    };
  }, [formulario.servicioId, cita.empleado]);

  function cambiar(campo, valor) {
    setError("");
    setExito("");
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function cambiarServicio(evento) {
    setError("");
    setExito("");
    setCargandoEmpleados(Boolean(evento.target.value));
    setFormulario((anterior) => ({
      ...anterior,
      servicioId: evento.target.value,
      empleadoId: "",
      horaInicio: "",
    }));
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError("");
    setExito("");
    if (inactivoSeleccionado) {
      setError("Quita los adicionales inactivos antes de guardar la cita.");
      return;
    }
    const datosBasicos = {
      clienteId: formulario.clienteId,
      nombre: nombreCliente(clienteElegido || {}),
      correo: clienteElegido?.correo || "",
      telefono: clienteElegido?.telefono || "",
      servicioId: formulario.servicioId,
      fecha: formulario.fecha,
      horaInicio: formulario.horaInicio,
    };
    const validacion = citaSolicitudSchema.safeParse(datosBasicos);
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message || "Revisa los datos de la cita.");
      return;
    }
    if (!Number(formulario.empleadoId) || !empleadoElegido) {
      setError("Selecciona un empleado activo que tenga asignado el servicio.");
      return;
    }
    if (!servicio || !Number.isInteger(duracionMinutos) || duracionMinutos <= 0) {
      setError("Selecciona un servicio activo con duración válida.");
      return;
    }
    if (!horaFin || !horasDisponibles.includes(formulario.horaInicio)) {
      setError("La hora no está disponible para el intervalo completo de esta cita.");
      return;
    }
    const observaciones = formulario.observaciones.trim();
    if (observaciones && (observaciones.length < 3 || observaciones.length > 500)) {
      setError("Las observaciones deben tener entre 3 y 500 caracteres.");
      return;
    }

    setOcupado(true);
    try {
      const disponibilidad = await consultarDisponibilidad({
        empleadoId: Number(formulario.empleadoId),
        servicioId: Number(formulario.servicioId),
        fecha: formulario.fecha,
        horaInicio: formulario.horaInicio,
        horaFin,
        citaIdExcluir: Number(cita.id),
      });
      if (!disponibilidad.disponible)
        throw new Error(disponibilidad.motivo || "El horario ya no está disponible.");

      await actualizarCita(cita.id, {
        clienteId: Number(formulario.clienteId),
        empleadoId: Number(formulario.empleadoId),
        servicioId: Number(formulario.servicioId),
        fecha: formulario.fecha,
        horaInicio: formulario.horaInicio,
        horaFin,
        duracionMinutos,
        precioServicio: servicioBase,
        costoAdicionales,
        costoTotal,
        observaciones: observaciones || null,
        adicionalIds: formulario.adicionalIds.map(Number),
      });
      setExito("Cita actualizada correctamente.");
      alGuardar();
    } catch (fallo) {
      setError(obtenerMensajeError(fallo));
    } finally {
      setOcupado(false);
    }
  }

  const sinCambiosPosibles = cargandoCatalogos || !servicios.length;

  return (
    <details className="mt-4 border-t border-slate-100 pt-3">
      <summary className="cursor-pointer font-medium text-brand-800">Editar cita</summary>
      <ApiError message={errorCatalogos} />
      {cargandoCatalogos ? (
        <PageLoading />
      ) : (
        <Form onSubmit={guardar} className="mt-3 grid items-start gap-3 lg:grid-cols-[1.1fr_.9fr]">
          <Card className="grid gap-4 p-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Cliente *
              <select
                value={formulario.clienteId}
                onChange={(evento) => cambiar("clienteId", evento.target.value)}
                required
                disabled={sinCambiosPosibles}
                className="field-control mt-1"
              >
                <option value="">Selecciona un cliente</option>
                {clientes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {nombreCliente(item)} · {item.correo}
                  </option>
                ))}
                {clienteElegido &&
                  !clientes.some((item) => Number(item.id) === Number(clienteElegido.id)) && (
                    <option value={clienteElegido.id}>
                      {nombreCliente(clienteElegido)} · registro actual
                    </option>
                  )}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Servicio principal *
              <select
                value={formulario.servicioId}
                onChange={cambiarServicio}
                required
                disabled={sinCambiosPosibles}
                className="field-control mt-1"
              >
                <option value="">Selecciona un servicio</option>
                {servicios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre} · {formatoMoneda(item.precioBase)}
                  </option>
                ))}
                {servicio && !servicios.some((item) => Number(item.id) === Number(servicio.id)) && (
                  <option value={servicio.id}>{servicio.nombre} · no disponible</option>
                )}
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Empleado *
              <select
                value={formulario.empleadoId}
                onChange={(evento) => {
                  cambiar("empleadoId", evento.target.value);
                  cambiar("horaInicio", "");
                }}
                required
                disabled={!formulario.servicioId || cargandoEmpleados}
                className="field-control mt-1"
              >
                <option value="">
                  {cargandoEmpleados ? "Buscando empleados…" : "Selecciona un empleado"}
                </option>
                {empleados.map((item) => (
                  <option key={item.id} value={item.id}>
                    {nombreCliente(item.usuario || {})} · {item.codigoEmpleado}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs font-normal text-muted">
                Solo se muestran empleados activos asignados al servicio.
              </span>
            </label>
            <label className="text-sm font-semibold">
              Fecha *
              <input
                type="date"
                value={formulario.fecha}
                min={fechaLocalISO()}
                onChange={(evento) => {
                  cambiar("fecha", evento.target.value);
                  cambiar("horaInicio", "");
                }}
                required
                className="field-control mt-1"
              />
            </label>
            <label className="text-sm font-semibold">
              Hora de inicio *
              <select
                value={formulario.horaInicio}
                onChange={(evento) => cambiar("horaInicio", evento.target.value)}
                required
                disabled={!agenda || cargandoAgenda || !horasDisponibles.length}
                className="field-control mt-1"
              >
                <option value="">
                  {cargandoAgenda ? "Consultando agenda…" : "Selecciona una hora disponible"}
                </option>
                {horasDisponibles.map((hora) => (
                  <option key={hora} value={hora}>
                    {hora}
                  </option>
                ))}
              </select>
              <FieldError>{errorAgenda}</FieldError>
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-semibold">Servicios adicionales</legend>
              {inactivoSeleccionado && (
                <p className="mb-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">
                  Esta cita conserva adicionales que fueron desactivados. Desmárcalos antes de
                  guardar; solo se permiten adicionales activos.
                </p>
              )}
              {adicionalesEditables.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {adicionalesEditables.map((item) => {
                    const seleccionado = idsAdicionales.has(String(item.id));
                    const activo = item.activo !== false;
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${activo || seleccionado ? "cursor-pointer border-slate-200 hover:bg-brand-50" : "cursor-not-allowed border-slate-100 opacity-60"}`}
                      >
                        <input
                          type="checkbox"
                          checked={seleccionado}
                          disabled={!activo && !seleccionado}
                          onChange={(evento) =>
                            cambiar(
                              "adicionalIds",
                              evento.target.checked
                                ? [...formulario.adicionalIds, String(item.id)]
                                : formulario.adicionalIds.filter((id) => id !== String(item.id)),
                            )
                          }
                          className="mt-1 accent-brand-900"
                        />
                        <span>
                          <span className="block font-semibold">
                            {item.nombre}
                            {!activo && " · Inactivo"}
                          </span>
                          <span className="text-xs text-muted">{formatoMoneda(item.precio)}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted">No hay servicios adicionales activos.</p>
              )}
              <p className="mt-2 text-xs text-muted">
                Los adicionales cambian el costo; la duración corresponde al servicio principal.
              </p>
            </fieldset>
            <label className="text-sm font-semibold sm:col-span-2">
              Observaciones
              <textarea
                rows={2}
                maxLength={500}
                value={formulario.observaciones}
                onChange={(evento) => cambiar("observaciones", evento.target.value)}
                className="field-control mt-1"
              />
              <span className="mt-1 block text-xs font-normal text-muted">
                Campo opcional, máximo 500 caracteres.
              </span>
            </label>
          </Card>
          <Card className="p-4">
            <h3 className="font-bold text-brand-950">Resumen y disponibilidad</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt>Servicio</dt>
                <dd className="text-right font-medium">{servicio?.nombre || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Adicionales</dt>
                <dd className="font-medium">{formatoMoneda(costoAdicionales)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-slate-200 pt-2">
                <dt className="font-semibold">Costo total</dt>
                <dd className="font-bold">{formatoMoneda(costoTotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Duración</dt>
                <dd className="font-medium">{servicio ? formatoDuracion(duracionMinutos) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Hora final</dt>
                <dd className="font-medium">{horaFin || "—"}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <h4 className="mb-2 text-sm font-semibold">Agenda del empleado</h4>
              <AgendaEmpleadoPanel
                empleadoId={formulario.empleadoId}
                fecha={formulario.fecha}
                agenda={agenda}
                cargando={cargandoAgenda}
                error={errorAgenda}
                horaSeleccionada={formulario.horaInicio}
              />
            </div>
            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}
            {exito && (
              <p role="status" className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {exito}
              </p>
            )}
            <Button
              type="submit"
              disabled={
                ocupado ||
                sinCambiosPosibles ||
                cargandoEmpleados ||
                cargandoAgenda ||
                !horasDisponibles.includes(formulario.horaInicio)
              }
              className="mt-4 w-full"
            >
              {ocupado ? "Guardando cambios…" : "Guardar cambios"}
            </Button>
          </Card>
        </Form>
      )}
    </details>
  );
}

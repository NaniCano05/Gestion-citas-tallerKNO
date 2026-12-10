import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { ApiError, FieldError, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import useAuth from "../hooks/useAuth";
import { listarAdicionalesActivos } from "../services/adicionalService";
import { consultarDisponibilidad, crearCita, listarEstadosCita } from "../services/citaService";
import ListaCitas from "../components/ListaCitas";
import AgendaEmpleadoPanel from "../components/AgendaEmpleadoPanel";
import useAgendaEmpleado from "../hooks/useAgendaEmpleado";
import { listarClientes } from "../services/clienteService";
import { listarEmpleadosActivos } from "../services/empleadoService";
import { listarServiciosActivos } from "../services/servicioService";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import { fechaLocalISO, formatoMoneda, formatoDuracion } from "../utils/format";
import { generarHorasDisponibles } from "../utils/availability";
import { citaSolicitudSchema, mensajeValidacion } from "../validation/schemas";
import { Form } from "../components/ui/form";
import { Card } from "../components/ui/card";

function sumarMinutos(hora, minutos) {
  if (!hora || !Number.isFinite(minutos)) return "";
  const [horas, mins] = hora.split(":").map(Number);
  const total = horas * 60 + mins + minutos;
  if (total < 0 || total >= 24 * 60) return "";
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function redondearMoneda(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}

export default function Citas() {
  const { usuario } = useAuth();
  const rol = obtenerRol(usuario);
  const esCliente = rol === "Cliente";
  const esEmpleado = rol === "Empleado";
  const empleadoPropioId = usuario.empleado?.id ? String(usuario.empleado.id) : "";
  const {
    items: servicios,
    cargando: cargandoServicios,
    error: errorServicios,
  } = useApiList(listarServiciosActivos);
  const {
    items: adicionales,
    cargando: cargandoAdicionales,
    error: errorAdicionales,
  } = useApiList(listarAdicionalesActivos);
  const [clientes, setClientes] = useState([]);
  const [estados, setEstados] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [servicioEmpleadosCargados, setServicioEmpleadosCargados] = useState("");
  const [cargandoComplementos, setCargandoComplementos] = useState(true);
  const [errorComplementos, setErrorComplementos] = useState("");
  const [errorEmpleados, setErrorEmpleados] = useState({
    servicioId: "",
    mensaje: "",
  });
  const [errorApi, setErrorApi] = useState("");
  const [exito, setExito] = useState("");
  const [versionCitas, setVersionCitas] = useState(0);
  const [disponibilidad, setDisponibilidad] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      empleadoId: esEmpleado ? empleadoPropioId : "",
      horaInicio: "",
      adicionalIds: [],
      observaciones: "",
    },
  });

  const servicioId = useWatch({ control, name: "servicioId" });
  const horaInicio = useWatch({ control, name: "horaInicio" });
  const adicionalIds = useWatch({ control, name: "adicionalIds" }) || [];
  const servicioElegido = servicios.find((item) => Number(item.id) === Number(servicioId));
  const adicionalesElegidos = adicionales.filter((item) => adicionalIds.includes(String(item.id)));
  const duracion = Number(servicioElegido?.duracionMinutos || 0);
  const precioServicio = Number(servicioElegido?.precioBase || 0);
  const costoAdicionales = redondearMoneda(
    adicionalesElegidos.reduce((suma, item) => suma + Number(item.precio || 0), 0),
  );
  const costoTotal = redondearMoneda(precioServicio + costoAdicionales);
  const horaFin = sumarMinutos(horaInicio, duracion);
  const fechaCita = useWatch({ control, name: "fecha" });
  const empleadoId = useWatch({ control, name: "empleadoId" });
  const clienteId = useWatch({ control, name: "clienteId" });
  const clienteElegido = clientes.find((cliente) => Number(cliente.id) === Number(clienteId));
  const empleadosDelServicio = servicioEmpleadosCargados === String(servicioId) ? empleados : [];
  const empleadoSeleccionadoDisponible = empleadosDelServicio.some(
    (item) => Number(item.id) === Number(empleadoId),
  );
  const {
    agenda,
    cargando: cargandoAgenda,
    error: errorAgenda,
  } = useAgendaEmpleado(empleadoId, fechaCita);
  const horasDisponibles = useMemo(
    () => generarHorasDisponibles(agenda, duracion, servicioId),
    [agenda, duracion, servicioId],
  );
  const claveDisponibilidad = [empleadoId, servicioId, fechaCita, horaInicio, horaFin].join("|");
  const datosDisponibilidad =
    disponibilidad?.clave === claveDisponibilidad ? disponibilidad.resultado : null;
  const datosCompletosParaDisponibilidad = Boolean(
    empleadoId && servicioId && fechaCita && horaInicio && horaFin,
  );
  const consultandoDisponibilidad = datosCompletosParaDisponibilidad && !datosDisponibilidad;
  const estadoPendiente = estados.find(
    (item) => item.nombre === "Pendiente" && item.activo !== false,
  );
  const opcionesNecesariasCargando =
    cargandoServicios || cargandoAdicionales || cargandoComplementos;

  useEffect(() => {
    let activo = true;
    async function cargarComplementos() {
      setCargandoComplementos(true);
      setErrorComplementos("");
      try {
        const [listaEstados, listaClientes] = await Promise.all([
          listarEstadosCita(),
          esCliente ? Promise.resolve([]) : listarClientes(),
        ]);
        if (activo) {
          setEstados(listaEstados);
          setClientes(listaClientes.filter((item) => item.activo));
        }
      } catch (errorCarga) {
        if (activo) setErrorComplementos(obtenerMensajeError(errorCarga));
      } finally {
        if (activo) setCargandoComplementos(false);
      }
    }
    cargarComplementos();
    return () => {
      activo = false;
    };
  }, [esCliente]);

  useEffect(() => {
    let activo = true;
    if (!servicioId || Number(servicioId) <= 0) {
      return undefined;
    }
    listarEmpleadosActivos(Number(servicioId))
      .then((resultado) => {
        if (activo) {
          setEmpleados(resultado);
          setServicioEmpleadosCargados(String(servicioId));
          setErrorEmpleados({ servicioId: String(servicioId), mensaje: "" });
        }
      })
      .catch((errorCarga) => {
        if (activo)
          setErrorEmpleados({
            servicioId: String(servicioId),
            mensaje: obtenerMensajeError(errorCarga),
          });
      });
    return () => {
      activo = false;
    };
  }, [servicioId]);

  useEffect(() => {
    let vigente = true;
    if (!empleadoId || !servicioId || !fechaCita || !horaInicio || !horaFin) {
      return undefined;
    }
    const temporizador = setTimeout(() => {
      consultarDisponibilidad({
        empleadoId: Number(empleadoId),
        servicioId: Number(servicioId),
        fecha: fechaCita,
        horaInicio,
        horaFin,
      })
        .then((resultado) => {
          if (vigente) setDisponibilidad({ clave: claveDisponibilidad, resultado });
        })
        .catch((fallo) => {
          if (vigente)
            setDisponibilidad({
              clave: claveDisponibilidad,
              resultado: {
                disponible: false,
                motivo: obtenerMensajeError(fallo),
              },
            });
        });
    }, 250);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [empleadoId, servicioId, fechaCita, horaInicio, horaFin, claveDisponibilidad]);

  const mensajeErrorEmpleados =
    errorEmpleados.servicioId === String(servicioId) ? errorEmpleados.mensaje : "";
  const cargandoEmpleados = Boolean(
    servicioId && servicioEmpleadosCargados !== String(servicioId) && !mensajeErrorEmpleados,
  );

  const ayudaCita = useMemo(() => {
    if (!servicioElegido) return "Selecciona el servicio para calcular costo y duración.";
    if (!horaInicio) return "Selecciona la hora de inicio para calcular la hora final.";
    if (!horaFin)
      return "La duración seleccionada terminaría después de medianoche. Elige otra hora.";
    return "El costo y la duración se calculan automáticamente.";
  }, [servicioElegido, horaInicio, horaFin]);

  async function enviar(datos) {
    setErrorApi("");
    setExito("");
    if (!estadoPendiente) {
      setErrorApi("No hay un estado activo disponible para registrar la cita.");
      return;
    }
    const validacion = citaSolicitudSchema.safeParse({
      clienteId: String(datos.clienteId || ""),
      nombre: [clienteElegido?.nombre, clienteElegido?.primerApellido].filter(Boolean).join(" "),
      correo: clienteElegido?.correo || "",
      telefono: clienteElegido?.telefono || "",
      servicioId: String(datos.servicioId || ""),
      fecha: datos.fecha || "",
      horaInicio: datos.horaInicio || "",
    });
    if (!validacion.success) {
      for (const issue of validacion.error.issues) {
        if (["clienteId", "servicioId", "fecha", "horaInicio"].includes(String(issue.path[0]))) {
          setError(String(issue.path[0]), {
            type: "manual",
            message: issue.message,
          });
        } else {
          setError("clienteId", {
            type: "manual",
            message: `Revisa los datos del cliente: ${issue.message}`,
          });
        }
      }
      return;
    }
    if (!horaFin || !horasDisponibles.includes(datos.horaInicio)) {
      setErrorApi("La hora ya no está disponible para esa duración. Selecciona otro horario.");
      return;
    }
    if (!datosDisponibilidad?.disponible) {
      setErrorApi(
        datosDisponibilidad?.motivo ||
          "Selecciona empleado, fecha y hora para consultar la disponibilidad antes de guardar.",
      );
      return;
    }

    const clienteId = esCliente ? Number(usuario.id) : Number(datos.clienteId);
    const datosApi = {
      clienteId,
      empleadoId: Number(datos.empleadoId),
      servicioId: Number(datos.servicioId),
      fecha: datos.fecha,
      horaInicio: datos.horaInicio,
      horaFin,
      duracionMinutos: duracion,
      precioServicio: redondearMoneda(precioServicio),
      costoAdicionales,
      costoTotal,
      observaciones: datos.observaciones.trim() || null,
      adicionalIds: (datos.adicionalIds || []).map(Number),
      estadoCitaId: Number(estadoPendiente.id),
      creadoPorUsuarioId: Number(usuario.id),
    };

    try {
      await crearCita(datosApi);
      setExito("Cita creada correctamente.");
      setVersionCitas((actual) => actual + 1);
      reset({
        clienteId: "",
        empleadoId: esEmpleado ? empleadoPropioId : "",
        servicioId: "",
        fecha: "",
        horaInicio: "",
        adicionalIds: [],
        observaciones: "",
      });
      setEmpleados([]);
      setDisponibilidad(null);
    } catch (errorCreacion) {
      setErrorApi(obtenerMensajeError(errorCreacion));
    }
  }

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Agenda del taller</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Citas y disponibilidad
          </h1>
          <p className="mt-3 max-w-2xl text-white/75">
            {esCliente
              ? "Consulta tus citas y su estado. El personal del taller gestiona nuevas citas y disponibilidad."
              : "Selecciona cliente, servicio, técnico y una hora disponible. El sistema comprobará el horario antes de guardar."}
          </p>
        </div>
      </section>
      <div className="page-shell">
        {esCliente ? (
          <div className="surface-card mb-8 p-5">
            <h2 className="text-xl font-bold text-brand-950">Consulta tus citas</h2>
            <p className="mt-1 text-muted">
              Las citas las crea el personal del establecimiento. Puedes cancelar las tuyas cuando
              el estado lo permita.
            </p>
            <Link className="mt-3 inline-flex font-semibold text-brand-800" to="/servicios">
              Explorar servicios →
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <p className="eyebrow">Nueva solicitud</p>
              <h2 className="section-title mt-2">Agenda tu servicio</h2>
              <p className="section-copy mt-2">
                Los campos con * son obligatorios. El precio final y la hora de salida se actualizan
                con la selección.
              </p>
            </div>
            <ApiError
              message={errorServicios || errorAdicionales || errorComplementos || errorApi}
            />
            {exito && (
              <p
                role="status"
                className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800"
              >
                {exito}
              </p>
            )}
            {opcionesNecesariasCargando ? (
              <PageLoading />
            ) : (
              <Form
                noValidate
                onSubmit={handleSubmit(enviar)}
                className="grid items-start gap-6 lg:grid-cols-[1.15fr_.85fr]"
              >
                <Card className="space-y-5 p-5 sm:p-7">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-900 font-bold text-white">
                      1
                    </span>
                    <div>
                      <h3 className="font-bold text-brand-950">Datos de la cita</h3>
                      <p className="text-sm text-muted">Cliente, servicio y técnico</p>
                    </div>
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    {!esCliente && (
                      <div className="md:col-span-2">
                        <label htmlFor="clienteId" className="mb-1.5 block text-sm font-semibold">
                          Cliente *
                        </label>
                        <select
                          id="clienteId"
                          className="field-control"
                          aria-invalid={Boolean(errors.clienteId)}
                          {...register("clienteId", {
                            validate: (value) => {
                              const cliente = clientes.find((item) => String(item.id) === value);
                              return mensajeValidacion(
                                citaSolicitudSchema.shape.clienteId,
                                value,
                              ) === true
                                ? cliente
                                  ? mensajeValidacion(
                                      citaSolicitudSchema.pick({
                                        nombre: true,
                                        correo: true,
                                        telefono: true,
                                      }),
                                      {
                                        nombre: [cliente.nombre, cliente.primerApellido]
                                          .filter(Boolean)
                                          .join(" "),
                                        correo: cliente.correo || "",
                                        telefono: cliente.telefono || "",
                                      },
                                    )
                                  : "Selecciona un cliente."
                                : mensajeValidacion(citaSolicitudSchema.shape.clienteId, value);
                            },
                          })}
                        >
                          <option value="">Selecciona un cliente</option>
                          {clientes.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.nombre} {item.primerApellido} · {item.correo}
                              {item.telefono ? ` · ${item.telefono}` : ""}
                            </option>
                          ))}
                        </select>
                        <FieldError>{errors.clienteId?.message}</FieldError>
                        {!clientes.length && !errorComplementos && (
                          <p className="mt-1 text-sm text-amber-800">
                            No hay clientes activos disponibles.
                          </p>
                        )}
                        {clienteElegido && (
                          <p className="mt-2 rounded-lg bg-brand-50 p-3 text-xs text-muted">
                            Datos del cliente:{" "}
                            {[clienteElegido.nombre, clienteElegido.primerApellido]
                              .filter(Boolean)
                              .join(" ")}{" "}
                            · {clienteElegido.correo} ·{" "}
                            {clienteElegido.telefono || "Teléfono no registrado"}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="servicioIdCita"
                        className="mb-1.5 block text-sm font-semibold"
                      >
                        Servicio *
                      </label>
                      <select
                        id="servicioIdCita"
                        className="field-control"
                        {...register("servicioId", {
                          validate: (value) =>
                            mensajeValidacion(citaSolicitudSchema.shape.servicioId, value),
                        })}
                        onChange={(event) => {
                          setValue("servicioId", event.target.value, {
                            shouldValidate: true,
                          });
                          setValue("empleadoId", esEmpleado ? empleadoPropioId : "");
                          setValue("horaInicio", "");
                        }}
                      >
                        <option value="">Selecciona un servicio</option>
                        {servicios.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.nombre} · {formatoMoneda(item.precioBase)} ·{" "}
                            {formatoDuracion(item.duracionMinutos)}
                          </option>
                        ))}
                      </select>
                      <FieldError>{errors.servicioId?.message}</FieldError>
                      {!servicios.length && !errorServicios && (
                        <p className="mt-1 text-sm text-amber-800">No hay servicios activos.</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="empleadoIdCita"
                        className="mb-1.5 block text-sm font-semibold"
                      >
                        Técnico que atiende el servicio *
                      </label>
                      <p className="mb-2 text-xs text-muted">
                        {!servicioId
                          ? "Primero selecciona un servicio para mostrar los técnicos que lo atienden."
                          : cargandoEmpleados
                            ? "Buscando técnicos para este servicio…"
                            : esEmpleado
                              ? "La cita quedará asignada a tu agenda."
                              : `${empleadosDelServicio.length} ${empleadosDelServicio.length === 1 ? "técnico disponible" : "técnicos disponibles"} para el servicio seleccionado.`}
                      </p>
                      {esEmpleado ? (
                        <>
                          <input
                            type="hidden"
                            {...register("empleadoId", {
                              validate: (value) =>
                                Number(value) > 0 || "Tu cuenta no tiene un empleado asociado.",
                            })}
                          />
                          <div className="field-control bg-slate-50 text-brand-950">
                            {[
                              usuario.empleado?.usuario?.nombre || usuario.nombre,
                              usuario.empleado?.usuario?.primerApellido || usuario.primerApellido,
                            ]
                              .filter(Boolean)
                              .join(" ") || "Técnico asignado"}
                          </div>
                        </>
                      ) : (
                        <select
                          id="empleadoIdCita"
                          disabled={!servicioId || cargandoEmpleados}
                          className="field-control"
                          {...register("empleadoId", {
                            validate: (value) => Number(value) > 0 || "Selecciona un técnico.",
                          })}
                        >
                          <option value="">
                            {cargandoEmpleados ? "Buscando técnicos…" : "Selecciona un técnico"}
                          </option>
                          {(servicioId && servicioEmpleadosCargados === String(servicioId)
                            ? empleados
                            : []
                          ).map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.usuario?.nombre} {item.usuario?.primerApellido} ·{" "}
                              {item.codigoEmpleado}
                            </option>
                          ))}
                        </select>
                      )}
                      <FieldError>{errors.empleadoId?.message || mensajeErrorEmpleados}</FieldError>
                      {servicioId &&
                        !empleadosDelServicio.length &&
                        !cargandoEmpleados &&
                        !mensajeErrorEmpleados && (
                          <p className="mt-1 text-sm text-amber-800">
                            No hay empleados activos asignados a este servicio.
                          </p>
                        )}
                      {esEmpleado &&
                        servicioId &&
                        !cargandoEmpleados &&
                        !mensajeErrorEmpleados &&
                        empleadosDelServicio.length > 0 &&
                        !empleadoSeleccionadoDisponible && (
                          <p className="mt-1 text-sm text-amber-800">
                            Tu cuenta no tiene asignado el servicio seleccionado.
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4 sm:col-span-2">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-900 font-bold text-white">
                        2
                      </span>
                      <div>
                        <h3 className="font-bold text-brand-950">Fecha y hora</h3>
                        <p className="text-sm text-muted">
                          Solo se ofrecen intervalos libres del horario del establecimiento.
                        </p>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="fechaCita" className="mb-1.5 block text-sm font-semibold">
                        Fecha *
                      </label>
                      <input
                        id="fechaCita"
                        type="date"
                        min={fechaLocalISO()}
                        className="field-control"
                        {...register("fecha", {
                          validate: (value) =>
                            mensajeValidacion(citaSolicitudSchema.shape.fecha, value),
                        })}
                      />
                      <FieldError>{errors.fecha?.message}</FieldError>
                    </div>
                    <div>
                      <label htmlFor="horaInicio" className="mb-1.5 block text-sm font-semibold">
                        Hora de inicio *
                      </label>
                      <select
                        id="horaInicio"
                        disabled={!agenda || cargandoAgenda || !horasDisponibles.length}
                        className="field-control"
                        {...register("horaInicio", {
                          validate: (value) => {
                            const validacionHora = mensajeValidacion(
                              citaSolicitudSchema.shape.horaInicio,
                              value,
                            );
                            if (validacionHora !== true) return validacionHora;
                            return (
                              horasDisponibles.includes(value) || "Selecciona una hora disponible."
                            );
                          },
                        })}
                      >
                        <option value="">
                          {cargandoAgenda
                            ? "Consultando agenda…"
                            : horasDisponibles.length
                              ? "Selecciona una hora disponible"
                              : "Sin horas disponibles"}
                        </option>
                        {horasDisponibles.map((hora) => (
                          <option key={hora} value={hora}>
                            {hora}
                          </option>
                        ))}
                      </select>
                      <FieldError>{errors.horaInicio?.message}</FieldError>
                      {agenda && !horasDisponibles.length && (
                        <p className="mt-1 text-sm text-amber-800">
                          No hay horarios disponibles para la duración de este servicio en esa
                          fecha.
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Servicios adicionales
                    </label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {adicionales.map((item) => (
                        <label
                          key={item.id}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-brand-50"
                        >
                          <input
                            type="checkbox"
                            value={item.id}
                            className="mt-1 accent-brand-900"
                            {...register("adicionalIds")}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-brand-950">
                              {item.nombre}
                            </span>
                            <span className="text-xs text-muted">{formatoMoneda(item.precio)}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      Opcional. Cada adicional aumenta el costo y no cambia la duración.
                    </p>
                    {!adicionales.length && !errorAdicionales && (
                      <p className="text-sm text-slate-500">No hay adicionales activos.</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="observaciones" className="mb-1.5 block text-sm font-semibold">
                      Observaciones
                    </label>
                    <textarea
                      id="observaciones"
                      rows="3"
                      maxLength={500}
                      className="field-control"
                      {...register("observaciones", {
                        validate: (value) =>
                          !value ||
                          (value.trim().length >= 3 && value.length <= 500) ||
                          "Si las indicas, usa entre 3 y 500 caracteres.",
                      })}
                    />
                    <FieldError>{errors.observaciones?.message}</FieldError>
                  </div>
                </Card>

                <Card className="h-fit p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-900 font-bold text-white">
                      3
                    </span>
                    <div>
                      <h2 className="font-bold text-brand-950">Resumen de la cita</h2>
                      <p className="text-sm text-muted">Costo, duración y disponibilidad</p>
                    </div>
                  </div>
                  <dl className="space-y-3 text-slate-700">
                    <div className="flex justify-between gap-4">
                      <dt>Servicio</dt>
                      <dd className="text-right font-medium">{servicioElegido?.nombre || "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Precio del servicio</dt>
                      <dd className="font-medium">{formatoMoneda(precioServicio)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Adicionales</dt>
                      <dd className="font-medium">{formatoMoneda(costoAdicionales)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                      <dt className="font-semibold">Costo total</dt>
                      <dd className="font-bold text-brand-900">{formatoMoneda(costoTotal)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Duración</dt>
                      <dd className="font-medium">
                        {servicioElegido ? formatoDuracion(duracion) : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Hora final</dt>
                      <dd className="font-medium">{horaFin || "—"}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm text-muted">{ayudaCita}</p>
                  {fechaCita && empleadoId && horaInicio && horaFin && (
                    <p
                      role="status"
                      className={`mt-3 rounded-lg p-3 text-sm ${consultandoDisponibilidad ? "bg-slate-100 text-slate-700" : datosDisponibilidad?.disponible ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}
                    >
                      {consultandoDisponibilidad
                        ? "Confirmando disponibilidad…"
                        : datosDisponibilidad?.motivo || "Esperando una hora disponible."}
                    </p>
                  )}
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <h2 className="mb-3 text-lg font-semibold text-brand-950">
                      Agenda del técnico
                    </h2>
                    <AgendaEmpleadoPanel
                      empleadoId={empleadoId}
                      fecha={fechaCita}
                      agenda={agenda}
                      cargando={cargandoAgenda}
                      error={errorAgenda}
                      horaSeleccionada={horaInicio}
                    />
                  </div>
                  <button
                    disabled={
                      isSubmitting ||
                      opcionesNecesariasCargando ||
                      !estadoPendiente ||
                      !servicioElegido ||
                      !horaFin ||
                      !clienteElegido ||
                      cargandoEmpleados ||
                      !empleadoSeleccionadoDisponible ||
                      cargandoAgenda ||
                      consultandoDisponibilidad ||
                      !datosDisponibilidad?.disponible
                    }
                    className="button-primary mt-6 w-full"
                  >
                    {isSubmitting ? "Guardando cita…" : "Confirmar cita"}
                  </button>
                </Card>
              </Form>
            )}
          </>
        )}
        <ListaCitas refreshToken={versionCitas} />
      </div>
    </>
  );
}

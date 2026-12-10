import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, EmptyState, PageLoading } from "./ApiMessage";
import useAuth from "../hooks/useAuth";
import {
  cancelarCita,
  cambiarEstadoCita,
  listarCitas,
  listarCitasCliente,
  listarCitasEmpleado,
  listarEstadosCita,
} from "../services/citaService";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import { formatoMoneda } from "../utils/format";
import EditarCita from "./EditarCita";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Badge } from "./ui/badge";

export default function ListaCitas({ refreshToken = 0 }) {
  const { usuario } = useAuth();
  const rol = obtenerRol(usuario);
  const [citas, setCitas] = useState([]);
  const [estados, setEstados] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [exito, setExito] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [motivos, setMotivos] = useState({});
  const [filaOcupada, setFilaOcupada] = useState(0);
  const [citaConfirmar, setCitaConfirmar] = useState(null);

  const claveCarga = `${rol}-${usuario.id}-${usuario.empleado?.id || ""}`;
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let vigente = true;
    const solicitud =
      rol === "Cliente"
        ? listarCitasCliente(usuario.id)
        : rol === "Empleado"
          ? usuario.empleado?.id
            ? listarCitasEmpleado(usuario.empleado.id)
            : Promise.reject(new Error("La cuenta de empleado no tiene una agenda asociada."))
          : listarCitas();
    Promise.all([solicitud, listarEstadosCita()])
      .then(([lista, catalogo]) => {
        if (vigente) {
          setCitas(lista);
          setEstados(catalogo);
          setResultado({ clave: claveCarga, version, error: "" });
        }
      })
      .catch((fallo) => {
        if (vigente)
          setResultado({
            clave: claveCarga,
            version,
            error: obtenerMensajeError(fallo),
          });
      });
    return () => {
      vigente = false;
    };
  }, [claveCarga, rol, usuario.id, usuario.empleado?.id, version, refreshToken]);
  const cargando = resultado?.clave !== claveCarga || resultado?.version !== version;
  const error = cargando ? "" : resultado.error;
  const citasOrdenadas = [...citas].sort((a, b) =>
    `${b.fecha} ${b.horaInicio}`.localeCompare(`${a.fecha} ${a.horaInicio}`),
  );

  async function cancelar(cita) {
    const motivoCancelacion = motivos[cita.id]?.trim();
    if (!motivoCancelacion || motivoCancelacion.length < 5) {
      setErrorAccion("Escribe un motivo de cancelación de al menos 5 caracteres.");
      return false;
    }
    setFilaOcupada(cita.id);
    setErrorAccion("");
    try {
      await cancelarCita(cita.id, motivoCancelacion);
      setExito("La cita se canceló correctamente.");
      setVersion((actual) => actual + 1);
      return true;
    } catch (fallo) {
      setErrorAccion(obtenerMensajeError(fallo));
      return false;
    } finally {
      setFilaOcupada(0);
    }
  }

  async function cambiarEstado(cita, estadoCitaId) {
    setFilaOcupada(cita.id);
    setErrorAccion("");
    try {
      await cambiarEstadoCita(cita.id, Number(estadoCitaId));
      setExito("El estado de la cita se actualizó.");
      setVersion((actual) => actual + 1);
    } catch (fallo) {
      setErrorAccion(obtenerMensajeError(fallo));
    } finally {
      setFilaOcupada(0);
    }
  }

  return (
    <section className="mx-auto w-full py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Citas registradas</h2>
          <p className="text-slate-600">
            {rol === "Cliente"
              ? "Tus citas"
              : rol === "Empleado"
                ? "Citas asignadas a tu agenda"
                : "Citas de todos los clientes"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setVersion((actual) => actual + 1)}
          className="rounded-lg border border-slate-300 bg-surface px-4 py-2 font-medium"
        >
          Actualizar
        </button>
      </div>
      <ApiError message={errorAccion || error} />
      {exito && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-green-800">
          {exito}
        </p>
      )}
      {!cargando && !error && citas.length > 1 && (
        <p className="mb-3 text-sm text-muted">
          Ordenadas por fecha y hora, de la más reciente a la más antigua.
        </p>
      )}
      {cargando ? (
        <PageLoading />
      ) : error && citas.length === 0 ? null : citas.length === 0 ? (
        <EmptyState>No hay citas registradas.</EmptyState>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {citasOrdenadas.map((cita) => {
            const cancelable = cita.estadoCita?.permiteCancelacionCliente === true;
            const editable = cita.estadoCita?.permiteEdicion === true;
            const estadosDestino = estados.filter(
              (estado) =>
                estado.activo &&
                estado.id !== cita.estadoCitaId &&
                !(cita.estadoCita?.nombre === "Cancelada" && estado.nombre === "Finalizada"),
            );
            return (
              <article
                key={cita.id}
                className="min-w-0 rounded-xl border border-slate-300 bg-surface p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="wrap-break-word text-base font-semibold leading-snug text-slate-900">
                      {cita.servicio?.nombre || "Cita"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {cita.fecha} · {cita.horaInicio}–{cita.horaFin}
                    </p>
                  </div>
                  <Badge
                    variant={
                      {
                        Pendiente: "warning",
                        Confirmada: "default",
                        "En proceso": "default",
                        Finalizada: "success",
                        Cancelada: "destructive",
                      }[cita.estadoCita?.nombre] || "muted"
                    }
                  >
                    {cita.estadoCita?.nombre || "Estado"}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                  <span className="text-sm text-muted">Total</span>
                  <strong className="text-brand-950">{formatoMoneda(cita.costoTotal)}</strong>
                  <Link
                    to={`/citas/${cita.id}`}
                    className="ml-auto inline-flex min-h-10 items-center font-semibold text-brand-800 no-underline hover:underline"
                  >
                    Ver detalle →
                  </Link>
                </div>
                <details className="mt-2 border-t border-slate-200 pt-2">
                  <summary className="min-h-10 cursor-pointer py-2 text-sm font-semibold text-brand-800">
                    Personas y servicios
                  </summary>
                  <div className="grid gap-2 pb-2 text-sm text-slate-700 sm:grid-cols-2">
                    <p className="min-w-0 wrap-break-word">
                      <strong>Cliente:</strong>{" "}
                      {[cita.cliente?.nombre, cita.cliente?.primerApellido]
                        .filter(Boolean)
                        .join(" ") || "—"}
                    </p>
                    <p className="min-w-0 wrap-break-word">
                      <strong>Empleado:</strong>{" "}
                      {[cita.empleado?.usuario?.nombre, cita.empleado?.usuario?.primerApellido]
                        .filter(Boolean)
                        .join(" ") || "—"}
                    </p>
                    <p className="min-w-0 wrap-break-word sm:col-span-2">
                      <strong>Adicionales:</strong>{" "}
                      {cita.adicionales?.map((item) => item.nombre).join(", ") || "Ninguno"}
                    </p>
                  </div>
                </details>
                {(cancelable || ((rol === "Administrador" || rol === "Empleado") && editable)) && (
                  <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-slate-200 pt-3">
                    {cancelable && (
                      <div className="min-w-0 flex-1 basis-40">
                        <label
                          className="mb-1 block text-xs font-medium"
                          htmlFor={`motivo-${cita.id}`}
                        >
                          Motivo para cancelar
                        </label>
                        <input
                          id={`motivo-${cita.id}`}
                          value={motivos[cita.id] || ""}
                          onChange={(event) =>
                            setMotivos((prev) => ({
                              ...prev,
                              [cita.id]: event.target.value,
                            }))
                          }
                          maxLength={255}
                          className="w-full rounded-lg border border-slate-300 bg-surface px-3 py-2"
                        />
                      </div>
                    )}
                    {cancelable && (
                      <button
                        type="button"
                        disabled={filaOcupada === cita.id}
                        onClick={() => setCitaConfirmar(cita)}
                        className="rounded-lg bg-red-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
                      >
                        Cancelar
                      </button>
                    )}
                    {(rol === "Administrador" || rol === "Empleado") && editable && (
                      <label className="flex flex-1 basis-44 items-center gap-2 text-xs">
                        Estado
                        <select
                          disabled={filaOcupada === cita.id}
                          value=""
                          onChange={(event) =>
                            event.target.value && cambiarEstado(cita, event.target.value)
                          }
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-surface px-3 py-2 text-sm"
                        >
                          <option value="">Cambiar</option>
                          {estadosDestino.map((estado) => (
                            <option key={estado.id} value={estado.id}>
                              {estado.nombre}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                )}
                {(rol === "Administrador" || rol === "Empleado") && editable && (
                  <EditarCita cita={cita} alGuardar={() => setVersion((actual) => actual + 1)} />
                )}
              </article>
            );
          })}
        </div>
      )}
      <Dialog
        open={Boolean(citaConfirmar)}
        onOpenChange={(abierto) => {
          if (!abierto) setCitaConfirmar(null);
        }}
        title="Confirmar cancelación"
        description="La cita dejará de ocupar el horario y esta acción quedará registrada en el sistema."
      >
        {citaConfirmar && (
          <>
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              {citaConfirmar.servicio?.nombre} · {citaConfirmar.fecha} · {citaConfirmar.horaInicio}–
              {citaConfirmar.horaFin}
            </p>
            <p className="mt-3 text-sm">
              <span className="font-semibold">Motivo:</span>{" "}
              {motivos[citaConfirmar.id] || "Sin indicar"}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setCitaConfirmar(null)}>
                Volver
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={filaOcupada === citaConfirmar.id}
                onClick={async () => {
                  if (await cancelar(citaConfirmar)) setCitaConfirmar(null);
                }}
              >
                Confirmar cancelación
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </section>
  );
}

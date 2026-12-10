import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FieldError } from "./ApiMessage";
import {
  actualizarRestriccionHorario,
  cambiarEstadoRestriccionHorario,
  crearRestriccionHorario,
} from "../services/horarioService";
import { obtenerMensajeError } from "../utils/auth";
import { restriccionHorarioSchema } from "../validation/schemas";
import { Button } from "./ui/button";

function erroresDelFormulario(resultado, setError) {
  for (const issue of resultado.error.issues) {
    const campo = String(issue.path[0]);
    setError(campo, { type: "manual", message: issue.message });
  }
}

export default function GestionRestriccion({ restriccion, tipos, empleados, alGuardar }) {
  const esEdicion = Boolean(restriccion);
  const [errorApi, setErrorApi] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cambiandoEstado, setCambiandoEstado] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      tipoRestriccionId: String(restriccion?.tipoRestriccionId ?? ""),
      empleadoId: restriccion?.empleadoId ? String(restriccion.empleadoId) : "",
      fecha: restriccion?.fecha?.slice(0, 10) || "",
      horaInicio: restriccion?.horaInicio || "",
      horaFin: restriccion?.horaFin || "",
      todoElDia: Boolean(restriccion?.todoElDia),
      motivo: restriccion?.motivo || "",
    },
  });
  const todoElDia = useWatch({ control, name: "todoElDia" });
  const registroTodoElDia = register("todoElDia");
  const empleadoActual =
    restriccion?.empleado &&
    !empleados.some((empleado) => Number(empleado.id) === Number(restriccion.empleadoId))
      ? [{ id: restriccion.empleadoId, usuario: restriccion.empleado.usuario }]
      : [];
  const opcionesEmpleado = [...empleadoActual, ...empleados];

  async function guardar(formulario) {
    setErrorApi("");
    setMensaje("");
    const resultado = restriccionHorarioSchema.safeParse(formulario);
    if (!resultado.success) {
      erroresDelFormulario(resultado, setError);
      return;
    }
    clearErrors();

    const datos = {
      tipoRestriccionId: Number(resultado.data.tipoRestriccionId),
      empleadoId: resultado.data.empleadoId ? Number(resultado.data.empleadoId) : null,
      fecha: resultado.data.fecha,
      horaInicio: resultado.data.todoElDia ? null : resultado.data.horaInicio,
      horaFin: resultado.data.todoElDia ? null : resultado.data.horaFin,
      todoElDia: resultado.data.todoElDia,
      motivo: resultado.data.motivo.trim(),
    };

    try {
      if (esEdicion) await actualizarRestriccionHorario(restriccion.id, datos);
      else await crearRestriccionHorario(datos);
      setMensaje(esEdicion ? "Restricción actualizada." : "Restricción creada.");
      if (!esEdicion) reset();
      alGuardar();
    } catch (fallo) {
      setErrorApi(obtenerMensajeError(fallo));
    }
  }

  async function alternarEstado() {
    setErrorApi("");
    setMensaje("");
    setCambiandoEstado(true);
    try {
      await cambiarEstadoRestriccionHorario(restriccion.id, !restriccion.activo);
      setMensaje(restriccion.activo ? "Restricción desactivada." : "Restricción activada.");
      alGuardar();
    } catch (fallo) {
      setErrorApi(obtenerMensajeError(fallo));
    } finally {
      setCambiandoEstado(false);
    }
  }

  const campos = (
    <>
      <label className="text-sm font-semibold">
        Tipo de restricción *
        <select className="field-control mt-1" {...register("tipoRestriccionId")}>
          <option value="">Selecciona un tipo</option>
          {tipos.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>
        <FieldError>{errors.tipoRestriccionId?.message}</FieldError>
      </label>
      <label className="text-sm font-semibold">
        Aplica a
        <select className="field-control mt-1" {...register("empleadoId")}>
          <option value="">Todo el establecimiento</option>
          {opcionesEmpleado.map((empleado) => (
            <option key={empleado.id} value={empleado.id}>
              {empleado.usuario?.nombre} {empleado.usuario?.primerApellido}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-xs font-normal text-muted">
          Elige un empleado para bloquear solo su agenda.
        </span>
        <FieldError>{errors.empleadoId?.message}</FieldError>
      </label>
      <label className="text-sm font-semibold">
        Fecha *
        <input type="date" className="field-control mt-1" {...register("fecha")} />
        <FieldError>{errors.fecha?.message}</FieldError>
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
        <input
          type="checkbox"
          className="accent-brand-700"
          {...registroTodoElDia}
          onChange={(evento) => {
            registroTodoElDia.onChange(evento);
            if (evento.target.checked) {
              setValue("horaInicio", "");
              setValue("horaFin", "");
            }
          }}
        />
        Bloquear todo el día
      </label>
      {todoElDia ? (
        <>
          <input type="hidden" {...register("horaInicio")} />
          <input type="hidden" {...register("horaFin")} />
          <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-900 sm:col-span-2">
            El bloqueo se aplicará durante todo el día.
          </p>
        </>
      ) : (
        <>
          <label className="text-sm font-semibold">
            Desde *
            <input type="time" className="field-control mt-1" {...register("horaInicio")} />
            <FieldError>{errors.horaInicio?.message}</FieldError>
          </label>
          <label className="text-sm font-semibold">
            Hasta *
            <input type="time" className="field-control mt-1" {...register("horaFin")} />
            <FieldError>{errors.horaFin?.message}</FieldError>
          </label>
        </>
      )}
      <label className="text-sm font-semibold sm:col-span-2">
        Motivo *
        <textarea rows={2} maxLength={255} className="field-control mt-1" {...register("motivo")} />
        <FieldError>{errors.motivo?.message}</FieldError>
      </label>
    </>
  );

  return (
    <div className={esEdicion ? "mt-3 border-t border-slate-200 pt-3" : ""}>
      {esEdicion ? (
        <details>
          <summary className="cursor-pointer font-semibold text-brand-800">
            Administrar restricción
          </summary>
          <form onSubmit={handleSubmit(guardar)} className="mt-3 grid gap-3 sm:grid-cols-2">
            {campos}
            <AccionesRestriccion
              ocupado={isSubmitting || cambiandoEstado}
              error={errorApi}
              mensaje={mensaje}
              activo={restriccion.activo}
              onAlternar={alternarEstado}
            />
          </form>
        </details>
      ) : (
        <form onSubmit={handleSubmit(guardar)} className="grid gap-3 sm:grid-cols-2">
          {campos}
          <AccionesRestriccion ocupado={isSubmitting} error={errorApi} mensaje={mensaje} />
        </form>
      )}
    </div>
  );
}

function AccionesRestriccion({ ocupado, error, mensaje, activo, onAlternar }) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
      {error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {error}
        </p>
      )}
      {mensaje && (
        <p role="status" className="w-full text-sm text-green-800">
          {mensaje}
        </p>
      )}
      <Button type="submit" disabled={ocupado}>
        {ocupado ? "Guardando..." : "Guardar restricción"}
      </Button>
      {onAlternar && (
        <Button type="button" variant="outline" disabled={ocupado} onClick={onAlternar}>
          {activo ? "Desactivar" : "Activar"}
        </Button>
      )}
    </div>
  );
}

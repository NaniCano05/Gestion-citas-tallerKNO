import { useState } from "react";
import { useForm } from "react-hook-form";
import useAuth from "../hooks/useAuth";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import {
  correoSchema,
  mensajeValidacion,
  nombreClienteSchema,
  telefonoClienteSchema,
} from "../validation/schemas";
import { Form } from "../components/ui/form";

export default function Perfil() {
  const { usuario, actualizarPerfil } = useAuth();
  const [errorApi, setErrorApi] = useState("");
  const [exito, setExito] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      nombre: usuario.nombre || "",
      primerApellido: usuario.primerApellido || "",
      segundoApellido: usuario.segundoApellido || "",
      correo: usuario.correo || "",
      telefono: usuario.telefono || "",
    },
  });

  async function guardar(datos) {
    setErrorApi("");
    setExito("");
    const perfil = {
      nombre: datos.nombre.trim(),
      primerApellido: datos.primerApellido.trim(),
      segundoApellido: datos.segundoApellido.trim() || null,
      correo: datos.correo.trim(),
      telefono: datos.telefono.trim() || null,
    };

    try {
      const actualizado = await actualizarPerfil(perfil);
      reset({
        nombre: actualizado.nombre || "",
        primerApellido: actualizado.primerApellido || "",
        segundoApellido: actualizado.segundoApellido || "",
        correo: actualizado.correo || "",
        telefono: actualizado.telefono || "",
      });
      setExito("Tus datos se actualizaron correctamente.");
    } catch (error) {
      setErrorApi(obtenerMensajeError(error));
    }
  }

  return (
    <section className="page-shell mx-auto max-w-3xl">
      <header className="mb-7">
        <p className="eyebrow">Tu cuenta</p>
        <h1 className="section-title mt-2">Mi perfil</h1>
        <p className="section-copy mt-2">Mantén actualizados tus datos de contacto.</p>
      </header>
      <Form
        className="surface-card grid gap-5 p-5 sm:grid-cols-2 sm:p-8"
        onSubmit={handleSubmit(guardar)}
        noValidate
      >
        {errorApi && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 sm:col-span-2"
          >
            {errorApi}
          </p>
        )}
        {exito && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900 sm:col-span-2"
          >
            {exito}
          </p>
        )}
        <div>
          <label htmlFor="perfil-nombre" className="mb-1.5 block text-sm font-semibold">
            Nombre
          </label>
          <input
            id="perfil-nombre"
            maxLength={100}
            className="field-control"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "perfil-nombre-error" : undefined}
            {...register("nombre", {
              validate: (value) => mensajeValidacion(nombreClienteSchema, value),
            })}
          />
          {errors.nombre && (
            <p id="perfil-nombre-error" role="alert" className="mt-1 text-sm text-red-700">
              {errors.nombre.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="perfil-primer-apellido" className="mb-1.5 block text-sm font-semibold">
            Primer apellido
          </label>
          <input
            id="perfil-primer-apellido"
            maxLength={100}
            className="field-control"
            aria-invalid={Boolean(errors.primerApellido)}
            aria-describedby={errors.primerApellido ? "perfil-primer-apellido-error" : undefined}
            {...register("primerApellido", {
              validate: (value) => mensajeValidacion(nombreClienteSchema, value),
            })}
          />
          {errors.primerApellido && (
            <p id="perfil-primer-apellido-error" role="alert" className="mt-1 text-sm text-red-700">
              {errors.primerApellido.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="perfil-segundo-apellido" className="mb-1.5 block text-sm font-semibold">
            Segundo apellido <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id="perfil-segundo-apellido"
            maxLength={100}
            className="field-control"
            aria-invalid={Boolean(errors.segundoApellido)}
            aria-describedby={errors.segundoApellido ? "perfil-segundo-apellido-error" : undefined}
            {...register("segundoApellido", {
              validate: (value) => !value.trim() || mensajeValidacion(nombreClienteSchema, value),
            })}
          />
          {errors.segundoApellido && (
            <p
              id="perfil-segundo-apellido-error"
              role="alert"
              className="mt-1 text-sm text-red-700"
            >
              {errors.segundoApellido.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="perfil-correo" className="mb-1.5 block text-sm font-semibold">
            Correo electrónico
          </label>
          <input
            id="perfil-correo"
            type="email"
            autoComplete="email"
            maxLength={150}
            className="field-control"
            aria-invalid={Boolean(errors.correo)}
            aria-describedby={errors.correo ? "perfil-correo-error" : undefined}
            {...register("correo", {
              validate: (value) => mensajeValidacion(correoSchema, value),
            })}
          />
          {errors.correo && (
            <p id="perfil-correo-error" role="alert" className="mt-1 text-sm text-red-700">
              {errors.correo.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="perfil-telefono" className="mb-1.5 block text-sm font-semibold">
            Teléfono <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id="perfil-telefono"
            type="tel"
            autoComplete="tel"
            maxLength={25}
            className="field-control"
            aria-invalid={Boolean(errors.telefono)}
            aria-describedby={errors.telefono ? "perfil-telefono-error" : undefined}
            {...register("telefono", {
              validate: (value) =>
                value.trim() ? mensajeValidacion(telefonoClienteSchema, value) : true,
            })}
          />
          {errors.telefono && (
            <p id="perfil-telefono-error" role="alert" className="mt-1 text-sm text-red-700">
              {errors.telefono.message}
            </p>
          )}
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-semibold">Rol de cuenta</span>
          <p
            className="field-control flex items-center bg-slate-50 text-muted"
            aria-label={`Rol de cuenta: ${obtenerRol(usuario)}`}
          >
            {obtenerRol(usuario)}
          </p>
          <p className="mt-1 text-xs text-muted">El rol no se puede cambiar desde el perfil.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5 sm:col-span-2">
          <button type="submit" disabled={isSubmitting} className="button-primary">
            {isSubmitting ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </Form>
    </section>
  );
}

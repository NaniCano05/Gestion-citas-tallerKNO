import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ApiError, FieldError } from "../components/ApiMessage";
import { registrarCliente } from "../services/clienteService";
import { obtenerMensajeError } from "../utils/auth";
import { clienteRegistroSchema, mensajeValidacion } from "../validation/schemas";
import { Form } from "../components/ui/form";

export default function Registro() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [errorApi, setErrorApi] = useState("");

  async function enviar(datos) {
    setErrorApi("");
    const datosApi = {
      nombre: datos.nombre.trim(),
      primerApellido: datos.primerApellido.trim(),
      segundoApellido: datos.segundoApellido.trim() || null,
      correo: datos.correo.trim(),
      telefono: datos.telefono.trim() || null,
      password: datos.password,
    };

    try {
      await registrarCliente(datosApi);
      reset();
      navigate("/login", {
        replace: true,
        state: { mensaje: "Tu cuenta se creó correctamente. Inicia sesión para continuar." },
      });
    } catch (error) {
      setErrorApi(obtenerMensajeError(error));
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Registro de cliente</h1>
      <p className="mb-6 text-slate-600">Crea una cuenta de cliente para utilizar el sistema.</p>
      <ApiError message={errorApi} />
      <Form
        onSubmit={handleSubmit(enviar)}
        className="space-y-4 rounded-xl border border-slate-200 bg-surface p-6"
      >
        <div>
          <label htmlFor="nombre" className="mb-1 block font-medium">
            Nombre *
          </label>
          <input
            id="nombre"
            maxLength={100}
            className="field-control"
            {...register("nombre", {
              validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.nombre, value),
            })}
          />
          <FieldError>{errors.nombre?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="primerApellido" className="mb-1 block font-medium">
            Primer apellido *
          </label>
          <input
            id="primerApellido"
            maxLength={100}
            className="field-control"
            {...register("primerApellido", {
              validate: (value) =>
                mensajeValidacion(clienteRegistroSchema.shape.primerApellido, value),
            })}
          />
          <FieldError>{errors.primerApellido?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="segundoApellido" className="mb-1 block font-medium">
            Segundo apellido
          </label>
          <input
            id="segundoApellido"
            maxLength={100}
            className="field-control"
            {...register("segundoApellido", {
              validate: (value) =>
                mensajeValidacion(clienteRegistroSchema.shape.segundoApellido, value),
            })}
          />
          <FieldError>{errors.segundoApellido?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="correo" className="mb-1 block font-medium">
            Correo electrónico *
          </label>
          <input
            id="correo"
            type="email"
            maxLength={150}
            autoComplete="email"
            className="field-control"
            {...register("correo", {
              validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.correo, value),
            })}
          />
          <FieldError>{errors.correo?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="telefono" className="mb-1 block font-medium">
            Teléfono (opcional)
          </label>
          <input
            id="telefono"
            type="tel"
            maxLength={25}
            autoComplete="tel"
            className="field-control"
            {...register("telefono", {
              validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.telefono, value),
            })}
          />
          <FieldError>{errors.telefono?.message}</FieldError>
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">
            Contraseña *
          </label>
          <input
            id="password"
            type="password"
            maxLength={100}
            autoComplete="new-password"
            className="field-control"
            {...register("password", {
              validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.password, value),
            })}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </div>
        <button disabled={isSubmitting} className="button-primary w-full disabled:opacity-60">
          {isSubmitting ? "Registrando..." : "Crear cuenta"}
        </button>
        <p className="text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link className="font-semibold text-blue-700 underline" to="/login">
            Inicia sesión
          </Link>
        </p>
      </Form>
    </section>
  );
}

import { useState } from "react";
import logoKno from "../assets/brand/logo-kno.jpg";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import useAuth from "../hooks/useAuth";
import { obtenerMensajeError } from "../utils/auth";
import { correoSchema, mensajeValidacion, passwordLoginSchema } from "../validation/schemas";
import { Form } from "../components/ui/form";

export default function Login() {
  const { usuario, cargando: cargandoSesion, errorSesion, iniciar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorApi, setErrorApi] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { correo: "", password: "" } });

  if (cargandoSesion)
    return (
      <div role="status" className="page-shell text-center">
        Cargando sesión...
      </div>
    );
  if (usuario) return <Navigate to="/" replace />;

  async function enviar(datos) {
    setErrorApi("");
    try {
      await iniciar({ correo: datos.correo.trim(), password: datos.password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (errorInicio) {
      setErrorApi(obtenerMensajeError(errorInicio));
    }
  }

  return (
    <section className="mx-auto grid min-h-[calc(100vh-150px)] w-[min(100%-2rem,80rem)] items-center gap-8 py-10 lg:grid-cols-[.95fr_1.05fr]">
      <section className="surface-card mx-auto w-full max-w-xl p-6 sm:p-10">
        <Link to="/" className="text-sm font-semibold text-brand-800 no-underline">
          ← Volver al inicio
        </Link>
        <p className="eyebrow mt-8">Taller Automotriz KNO</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
          Inicia sesión
        </h1>
        <p className="section-copy mt-3">
          Ingresa a tu cuenta para consultar servicios, citas y tu perfil.
        </p>
        {location.state?.mensaje && (
          <p role="status" className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {location.state.mensaje}
          </p>
        )}
        {errorSesion && (
          <p
            role="status"
            className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {errorSesion}
          </p>
        )}
        <Form className="mt-8 space-y-5" onSubmit={handleSubmit(enviar)} noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-semibold" htmlFor="correo">
              Correo electrónico
            </label>
            <input
              id="correo"
              type="email"
              autoComplete="username"
              maxLength={150}
              aria-invalid={Boolean(errors.correo)}
              aria-describedby={errors.correo ? "correo-error" : undefined}
              className="field-control"
              {...register("correo", {
                validate: (value) => mensajeValidacion(correoSchema, value),
              })}
            />
            {errors.correo && (
              <p id="correo-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.correo.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              maxLength={100}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="field-control"
              {...register("password", {
                validate: (value) => mensajeValidacion(passwordLoginSchema, value),
              })}
            />
            {errors.password && (
              <p id="password-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.password.message}
              </p>
            )}
          </div>
          {errorApi && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {errorApi}
            </p>
          )}
          <button type="submit" disabled={isSubmitting} className="button-primary w-full">
            {isSubmitting ? "Verificando acceso…" : "Iniciar sesión"}
          </button>
        </Form>
        <p className="mt-6 text-sm text-muted">
          ¿No tienes cuenta?{" "}
          <Link to="/registro" className="font-semibold text-brand-800">
            Regístrate como cliente
          </Link>
        </p>
      </section>
      <aside className="relative hidden min-h-110 overflow-hidden border-l-4 border-brand-700 bg-brand-950 p-6 lg:block">
        <div className="flex min-h-75 items-center justify-center border-b border-white/20 bg-brand-900 p-8">
          <img
            src={logoKno}
            alt="Logo de Taller Automotriz KNO"
            className="max-h-64 w-full object-contain"
            width="900"
            height="600"
            decoding="async"
          />
        </div>
        <div className="mt-4 border-t border-white/20 pt-4 text-white">
          <p className="eyebrow text-brand-500!">Alajuela · Costa Rica</p>
          <h2 className="display-title mt-2 text-3xl">Servicio con criterio.</h2>
          <p className="mt-2 text-sm text-white/70">
            Consulta el catálogo, el equipo y los horarios antes de reservar.
          </p>
        </div>
      </aside>
    </section>
  );
}

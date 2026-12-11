import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { ApiError, EmptyState, FieldError, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import useAuth from "../hooks/useAuth";
import {
  crearEmpleado,
  listarEmpleados,
  listarUsuariosEmpleado,
} from "../services/empleadoService";
import { listarEspecialidades, listarServiciosActivos } from "../services/servicioService";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import GestionEmpleado from "../components/GestionEmpleado";
import { Badge } from "../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Form } from "../components/ui/form";

const listarUsuariosEmpleadoVacio = () => Promise.resolve([]);

export default function Empleados() {
  const { usuario } = useAuth();
  const esAdmin = obtenerRol(usuario) === "Administrador";
  const { items: empleados, cargando, error, recargar } = useApiList(listarEmpleados);
  const { items: especialidades, cargando: cargandoEspecialidades } =
    useApiList(listarEspecialidades);
  const { items: servicios, cargando: cargandoServicios } = useApiList(listarServiciosActivos);
  const {
    items: usuarios,
    cargando: cargandoUsuarios,
    error: errorUsuarios,
    recargar: recargarUsuarios,
  } = useApiList(esAdmin ? listarUsuariosEmpleado : listarUsuariosEmpleadoVacio);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm();
  const [errorApi, setErrorApi] = useState("");
  const [exito, setExito] = useState("");
  const especialidadSeleccionada = Number(useWatch({ control, name: "especialidadId" }));

  const usuariosDisponibles = useMemo(
    () => usuarios.filter((item) => item.activo && !item.empleado),
    [usuarios],
  );
  const serviciosDisponibles = useMemo(
    () => servicios.filter((item) => Number(item.especialidadId) === especialidadSeleccionada),
    [servicios, especialidadSeleccionada],
  );
  const empleadosVisibles = useMemo(
    () =>
      [
        ...(esAdmin ? empleados : empleados.filter((item) => item.activo && item.usuario?.activo)),
      ].sort((a, b) =>
        `${a.usuario?.nombre || ""} ${a.usuario?.primerApellido || ""}`.localeCompare(
          `${b.usuario?.nombre || ""} ${b.usuario?.primerApellido || ""}`,
          "es",
        ),
      ),
    [empleados, esAdmin],
  );

  async function enviar(datos) {
    setErrorApi("");
    setExito("");
    try {
      await crearEmpleado({
        usuarioId: Number(datos.usuarioId),
        especialidadId: Number(datos.especialidadId),
        codigoEmpleado: datos.codigoEmpleado.trim(),
        descripcion: datos.descripcion.trim() || null,
        servicioIds: datos.servicioIds.map(Number),
      });
      setExito("Empleado creado correctamente.");
      reset();
      recargar();
      recargarUsuarios();
    } catch (errorCreacion) {
      setErrorApi(obtenerMensajeError(errorCreacion));
    }
  }

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Equipo del taller</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Empleados</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta el personal, sus especialidades y los servicios que atiende.
          </p>
        </div>
      </section>
      <section className="page-shell">
        {esAdmin && (
          <div className="mb-7 flex justify-end">
            <a
              href="/docs/datos-iniciales/empleados.csv"
              download
              className="button-secondary px-3! py-2! text-sm no-underline"
            >
              Descargar roster de referencia
            </a>
          </div>
        )}

        {esAdmin && (
          <details className="surface-card mb-8 p-5 sm:p-6" open>
            <summary className="cursor-pointer text-xl font-semibold text-brand-950">
              Registrar empleado
            </summary>
            <p className="mt-3 text-sm text-slate-600">
              Registra la ficha laboral y asigna servicios a una cuenta activa con rol Empleado. Las
              cuentas de empleados deben estar creadas previamente.
            </p>
            <Form onSubmit={handleSubmit(enviar)} className="mt-5 grid gap-4 md:grid-cols-2">
              <ApiError message={errorApi || errorUsuarios} />
              {exito && (
                <p
                  role="status"
                  className="rounded-lg bg-green-50 p-3 text-green-800 md:col-span-2"
                >
                  {exito}
                </p>
              )}
              {usuariosDisponibles.length === 0 && !cargandoUsuarios && (
                <p className="rounded-lg bg-amber-50 p-3 text-amber-900 md:col-span-2">
                  No hay cuentas activas con rol Empleado disponibles para asociar. Primero debe
                  existir una cuenta de empleado sin ficha laboral; el registro público solo crea
                  cuentas de clientes. Para preparar las cuentas locales de demostración, ejecuta
                  <code className="mx-1 rounded bg-amber-100 px-1">
                    node scripts/preparar-cuentas-empleado.mjs
                  </code>
                  desde la raíz del proyecto y vuelve a cargar esta página.
                </p>
              )}
              <div>
                <label htmlFor="usuarioId" className="mb-1 block font-medium">
                  Cuenta existente de empleado *
                </label>
                <select
                  id="usuarioId"
                  className="field-control"
                  {...register("usuarioId", {
                    required: "Selecciona un usuario Empleado.",
                  })}
                >
                  <option value="">Selecciona una cuenta activa sin ficha</option>
                  {usuariosDisponibles.map((item) => (
                    <option key={item.id} value={item.id}>
                      ID {item.id} · {item.nombre} {item.primerApellido} · {item.correo}
                    </option>
                  ))}
                </select>
                <FieldError>{errors.usuarioId?.message}</FieldError>
              </div>
              <div>
                <label htmlFor="especialidadIdEmpleado" className="mb-1 block font-medium">
                  Especialidad *
                </label>
                <select
                  id="especialidadIdEmpleado"
                  className="field-control"
                  {...register("especialidadId", {
                    required: "Selecciona una especialidad.",
                  })}
                >
                  <option value="">Selecciona una especialidad</option>
                  {especialidades
                    .filter((item) => item.activo)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nombre}
                      </option>
                    ))}
                </select>
                <FieldError>{errors.especialidadId?.message}</FieldError>
              </div>
              <div>
                <label htmlFor="codigoEmpleado" className="mb-1 block font-medium">
                  Código (letras, números, guion o guion bajo) *
                </label>
                <input
                  id="codigoEmpleado"
                  maxLength={30}
                  className="field-control"
                  {...register("codigoEmpleado", {
                    required: "El código es obligatorio.",
                    minLength: {
                      value: 3,
                      message: "Usa al menos 3 caracteres.",
                    },
                    maxLength: { value: 30, message: "Máximo 30 caracteres." },
                    pattern: {
                      value: /^[A-Za-z0-9_-]+$/,
                      message: "Solo letras, números, guiones y guion bajo.",
                    },
                  })}
                />
                <FieldError>{errors.codigoEmpleado?.message}</FieldError>
              </div>
              <div>
                <label htmlFor="descripcionEmpleado" className="mb-1 block font-medium">
                  Descripción
                </label>
                <input
                  id="descripcionEmpleado"
                  maxLength={500}
                  className="field-control"
                  {...register("descripcion", {
                    validate: (value) =>
                      !value ||
                      (value.trim().length >= 3 && value.length <= 500) ||
                      "Si la indicas, debe tener entre 3 y 500 caracteres.",
                  })}
                />
                <FieldError>{errors.descripcion?.message}</FieldError>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="servicioIds" className="mb-1 block font-medium">
                  Servicios que puede atender * (selección múltiple)
                </label>
                <select
                  id="servicioIds"
                  multiple
                  size="5"
                  disabled={!especialidadSeleccionada || cargandoServicios}
                  className="field-control"
                  {...register("servicioIds", {
                    validate: (value) => value?.length > 0 || "Selecciona al menos un servicio.",
                  })}
                >
                  {serviciosDisponibles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-slate-500">
                  Mantén Ctrl (Windows) o Cmd (Mac) para elegir varios.
                </p>
                <FieldError>{errors.servicioIds?.message}</FieldError>
              </div>
              <button
                disabled={
                  isSubmitting ||
                  cargandoEspecialidades ||
                  cargandoUsuarios ||
                  usuariosDisponibles.length === 0
                }
                className="button-primary w-fit disabled:opacity-60 md:col-span-2"
              >
                {isSubmitting ? "Guardando..." : "Crear empleado"}
              </button>
            </Form>
          </details>
        )}

        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <PageLoading />
        ) : error && empleados.length === 0 ? null : empleadosVisibles.length === 0 ? (
          <EmptyState>No hay empleados registrados.</EmptyState>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-surface">
            <Table className="min-w-200">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Código</TableHead>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Especialidad</TableHead>
                  <TableHead>Servicios asignados</TableHead>
                  <TableHead>Citas</TableHead>
                  <TableHead>Estado y acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {empleadosVisibles.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.codigoEmpleado}</TableCell>
                    <TableCell>
                      {item.usuario?.nombre} {item.usuario?.primerApellido}
                      <br />
                      <span className="text-xs text-muted">{item.usuario?.correo}</span>
                    </TableCell>
                    <TableCell>{item.especialidad?.nombre || "—"}</TableCell>
                    <TableCell>
                      {item.servicios?.length
                        ? item.servicios.map((servicio) => servicio.nombre).join(", ")
                        : "—"}
                    </TableCell>
                    <TableCell>{item._count?.citas ?? 0}</TableCell>
                    <TableCell>
                      <Badge variant={item.activo ? "success" : "muted"}>
                        {item.activo ? "Activo" : "Inactivo"}
                      </Badge>
                      <div className="mt-2">
                        <Link
                          to={`/empleados/${item.id}`}
                          className="font-semibold text-brand-800 no-underline hover:underline"
                        >
                          Ver detalle
                        </Link>
                      </div>
                      {esAdmin && (
                        <GestionEmpleado
                          empleado={item}
                          especialidades={especialidades}
                          servicios={servicios}
                          alGuardar={recargar}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </>
  );
}

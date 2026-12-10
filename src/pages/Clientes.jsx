import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ApiError, EmptyState, FieldError, PageLoading } from "../components/ApiMessage.jsx";
import useApiList from "../hooks/useApiList.js";
import { listarClientes, registrarCliente } from "../services/clienteService.js";
import { obtenerMensajeError } from "../utils/auth.js";
import { clienteRegistroSchema, mensajeValidacion } from "../validation/schemas.js";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Dialog } from "../components/ui/dialog.jsx";
import { Form } from "../components/ui/form.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table.jsx";

export default function Clientes() {
  const navigate = useNavigate();
  const { items: clientes, cargando, error, recargar } = useApiList(listarClientes);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors: errores, isSubmitting },
  } = useForm();
  const clientesOrdenados = [...clientes].sort((a, b) =>
    [a.nombre, a.primerApellido, a.segundoApellido]
      .filter(Boolean)
      .join(" ")
      .localeCompare(
        [b.nombre, b.primerApellido, b.segundoApellido].filter(Boolean).join(" "),
        "es",
      ),
  );

  async function crearCuentaCliente(datos) {
    setErrorRegistro("");
    try {
      await registrarCliente({
        nombre: datos.nombre.trim(),
        primerApellido: datos.primerApellido.trim(),
        segundoApellido: datos.segundoApellido.trim() || null,
        correo: datos.correo.trim(),
        telefono: datos.telefono.trim() || null,
        password: datos.password,
      });
      navigate("/", {
        replace: true,
        state: { mensaje: "El cliente se registró correctamente." },
      });
    } catch (fallo) {
      setErrorRegistro(obtenerMensajeError(fallo));
    }
  }

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Administración de cuentas</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Clientes</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta las cuentas registradas y su estado.
          </p>
        </div>
      </section>
      <section className="page-shell">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <p className="section-copy">
            Las cuentas creadas aquí y en el registro público tienen el rol Cliente.
          </p>
          <Button type="button" onClick={() => setFormularioAbierto(true)}>
            Registrar cliente
          </Button>
        </div>
        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <PageLoading />
        ) : error && clientes.length === 0 ? null : clientes.length === 0 ? (
          <EmptyState>No hay clientes registrados.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-surface">
            <Table className="min-w-162.5">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientesOrdenados.map((cliente) => (
                  <TableRow key={cliente.id}>
                    <TableCell className="font-medium">
                      {[cliente.nombre, cliente.primerApellido, cliente.segundoApellido]
                        .filter(Boolean)
                        .join(" ")}
                    </TableCell>
                    <TableCell>{cliente.correo}</TableCell>
                    <TableCell>{cliente.telefono || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={cliente.activo ? "success" : "muted"}>
                        {cliente.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
      <Dialog
        open={formularioAbierto}
        onOpenChange={setFormularioAbierto}
        title="Registrar cliente"
        description="Se creará una cuenta con rol Cliente usando el registro existente del sistema."
      >
        <ApiError message={errorRegistro} />
        <Form
          onSubmit={handleSubmit(crearCuentaCliente)}
          className="grid max-h-[70vh] gap-3 overflow-y-auto pr-1"
        >
          <label>
            Nombre *
            <input
              maxLength={100}
              autoComplete="given-name"
              className="field-control mt-1"
              {...register("nombre", {
                validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.nombre, value),
              })}
            />
            <FieldError>{errores.nombre?.message}</FieldError>
          </label>
          <label>
            Primer apellido *
            <input
              maxLength={100}
              autoComplete="family-name"
              className="field-control mt-1"
              {...register("primerApellido", {
                validate: (value) =>
                  mensajeValidacion(clienteRegistroSchema.shape.primerApellido, value),
              })}
            />
            <FieldError>{errores.primerApellido?.message}</FieldError>
          </label>
          <label>
            Segundo apellido
            <input
              maxLength={100}
              className="field-control mt-1"
              {...register("segundoApellido", {
                validate: (value) =>
                  mensajeValidacion(clienteRegistroSchema.shape.segundoApellido, value),
              })}
            />
            <FieldError>{errores.segundoApellido?.message}</FieldError>
          </label>
          <label>
            Correo electrónico *
            <input
              type="email"
              maxLength={150}
              autoComplete="email"
              className="field-control mt-1"
              {...register("correo", {
                validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.correo, value),
              })}
            />
            <FieldError>{errores.correo?.message}</FieldError>
          </label>
          <label>
            Teléfono (opcional)
            <input
              type="tel"
              maxLength={25}
              autoComplete="tel"
              className="field-control mt-1"
              {...register("telefono", {
                validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.telefono, value),
              })}
            />
            <FieldError>{errores.telefono?.message}</FieldError>
          </label>
          <label>
            Contraseña *
            <input
              type="password"
              maxLength={100}
              autoComplete="new-password"
              className="field-control mt-1"
              {...register("password", {
                validate: (value) => mensajeValidacion(clienteRegistroSchema.shape.password, value),
              })}
            />
            <FieldError>{errores.password?.message}</FieldError>
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button disabled={isSubmitting}>
              {isSubmitting ? "Registrando..." : "Guardar cliente"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setFormularioAbierto(false)}
            >
              Cancelar
            </Button>
          </div>
        </Form>
      </Dialog>
    </>
  );
}

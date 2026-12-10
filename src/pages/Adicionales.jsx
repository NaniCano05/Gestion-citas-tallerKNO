import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ApiError, EmptyState, FieldError, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import useAuth from "../hooks/useAuth";
import { crearAdicional, listarAdicionales } from "../services/adicionalService";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import { formatoMoneda } from "../utils/format";
import GestionAdicional from "../components/GestionAdicional";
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

export default function Adicionales() {
  const { usuario } = useAuth();
  const esAdmin = obtenerRol(usuario) === "Administrador";
  const { items, cargando, error, recargar } = useApiList(listarAdicionales);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [errorApi, setErrorApi] = useState("");
  const [exito, setExito] = useState("");
  const adicionalesVisibles = [...(esAdmin ? items : items.filter((item) => item.activo))].sort(
    (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  );

  async function enviar(datos) {
    setErrorApi("");
    setExito("");
    try {
      await crearAdicional({
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion.trim(),
        precio: datos.precio,
      });
      setExito("Servicio adicional creado correctamente.");
      reset();
      recargar();
    } catch (errorCreacion) {
      setErrorApi(obtenerMensajeError(errorCreacion));
    }
  }

  return (
    <>
      <section className="bg-brand-950 text-white">
        <div className="mx-auto w-[min(100%-2rem,80rem)] py-12 sm:py-16">
          <p className="eyebrow text-copper-100!">Complementos del servicio</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Servicios adicionales
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/75">
            Consulta opciones y precios que pueden agregarse a una cita.
          </p>
        </div>
      </section>
      <section className="page-shell">
        {esAdmin && (
          <details className="surface-card mb-8 p-5 sm:p-6">
            <summary className="cursor-pointer text-xl font-semibold text-brand-950">
              Registrar adicional
            </summary>
            <Form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(enviar)}>
              <ApiError message={errorApi} />
              {exito && (
                <p
                  role="status"
                  className="rounded-lg bg-green-50 p-3 text-green-800 md:col-span-2"
                >
                  {exito}
                </p>
              )}
              <div>
                <label htmlFor="nombreAdicional" className="mb-1 block font-medium">
                  Nombre *
                </label>
                <input
                  id="nombreAdicional"
                  maxLength={120}
                  className="field-control"
                  {...register("nombre", {
                    required: "El nombre es obligatorio.",
                    minLength: {
                      value: 3,
                      message: "Usa al menos 3 caracteres.",
                    },
                    maxLength: {
                      value: 120,
                      message: "Máximo 120 caracteres.",
                    },
                  })}
                />
                <FieldError>{errors.nombre?.message}</FieldError>
              </div>
              <div>
                <label htmlFor="precioAdicional" className="mb-1 block font-medium">
                  Precio (₡) *
                </label>
                <input
                  id="precioAdicional"
                  type="number"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  className="field-control"
                  {...register("precio", {
                    required: "El precio es obligatorio.",
                    valueAsNumber: true,
                    min: {
                      value: 0,
                      message: "El precio no puede ser negativo.",
                    },
                    max: {
                      value: 99999999.99,
                      message: "El precio supera el máximo permitido.",
                    },
                    validate: (value) => Number.isFinite(value) || "Escribe un precio válido.",
                  })}
                />
                <FieldError>{errors.precio?.message}</FieldError>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="descripcionAdicional" className="mb-1 block font-medium">
                  Descripción *
                </label>
                <textarea
                  id="descripcionAdicional"
                  rows="3"
                  maxLength={500}
                  className="field-control"
                  {...register("descripcion", {
                    required: "La descripción es obligatoria.",
                    minLength: {
                      value: 10,
                      message: "Usa al menos 10 caracteres.",
                    },
                    maxLength: {
                      value: 500,
                      message: "Máximo 500 caracteres.",
                    },
                  })}
                />
                <FieldError>{errors.descripcion?.message}</FieldError>
              </div>
              <button
                disabled={isSubmitting}
                className="button-primary w-fit disabled:opacity-60 md:col-span-2"
              >
                {isSubmitting ? "Guardando..." : "Crear adicional"}
              </button>
            </Form>
          </details>
        )}

        <ApiError message={error} onRetry={recargar} />
        {cargando ? (
          <PageLoading />
        ) : error && items.length === 0 ? null : adicionalesVisibles.length === 0 ? (
          <EmptyState>No hay servicios adicionales registrados.</EmptyState>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-surface">
            <Table className="min-w-170">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nombre</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adicionalesVisibles.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-brand-950">{item.nombre}</TableCell>
                    <TableCell className="text-muted">{item.descripcion}</TableCell>
                    <TableCell>{formatoMoneda(item.precio)}</TableCell>
                    <TableCell>
                      <Badge variant={item.activo ? "success" : "muted"}>
                        {item.activo ? "Activo" : "Inactivo"}
                      </Badge>
                      {esAdmin && (
                        <div className="mt-2">
                          <GestionAdicional adicional={item} alGuardar={recargar} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/adicionales/${item.id}`}
                        className="font-semibold text-brand-800 no-underline hover:underline"
                      >
                        Ver detalle
                      </Link>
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

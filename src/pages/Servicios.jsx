import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { ApiError, EmptyState, FieldError, PageLoading } from "../components/ApiMessage";
import useApiList from "../hooks/useApiList";
import {
  crearServicio,
  listarEspecialidades,
  listarImagenes,
  listarServicios,
  subirImagenServicio,
  tieneImagenServicio,
  obtenerUrlImagen,
} from "../services/servicioService";
import { obtenerMensajeError, obtenerRol } from "../utils/auth";
import useAuth from "../hooks/useAuth";
import ServicioCard from "../components/ServicioCard";
import GestionServicio from "../components/GestionServicio";
import ImagePicker from "../components/ImagePicker";
import { Form } from "../components/ui/form";

const listarVacio = () => Promise.resolve([]);

export default function Servicios() {
  const { usuario } = useAuth();
  const esAdmin = obtenerRol(usuario) === "Administrador";
  const { items: servicios, cargando, error, recargar } = useApiList(listarServicios);
  const { items: imagenes, error: errorImagenes } = useApiList(
    esAdmin ? listarImagenes : listarVacio,
  );
  const {
    items: especialidades,
    cargando: cargandoEspecialidades,
    error: errorEspecialidades,
  } = useApiList(listarEspecialidades);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: errores, isSubmitting },
  } = useForm({ shouldUnregister: true });
  const [errorApi, setErrorApi] = useState("");
  const [exito, setExito] = useState("");
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
  const [imagenExistente, setImagenExistente] = useState("");
  const [fuenteImagen, setFuenteImagen] = useState("archivo");
  const [busqueda, setBusqueda] = useState("");
  const [especialidadFiltro, setEspecialidadFiltro] = useState("todas");
  const registroImagen = register("imagen", {
    required: fuenteImagen === "archivo" ? "Selecciona una imagen." : false,
    validate: {
      formato: (files) =>
        !files?.[0] ||
        ["image/jpeg", "image/png", "image/webp"].includes(files[0].type) ||
        "El archivo debe ser JPG, PNG o WEBP.",
      tamano: (files) =>
        !files?.[0] || files[0].size <= 2 * 1024 * 1024 || "La imagen no puede superar 2 MB.",
    },
  });

  async function enviar(datos) {
    setErrorApi("");
    setExito("");
    try {
      if (fuenteImagen === "existente" && !imagenExistente) {
        setErrorApi("Selecciona una imagen existente.");
        return;
      }
      const imagenFinal =
        fuenteImagen === "existente"
          ? imagenExistente
          : await subirImagenServicio(datos.imagen[0]);
      await crearServicio({
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion.trim(),
        precioBase: datos.precioBase,
        duracionMinutos: datos.duracionMinutos,
        especialidadId: datos.especialidadId,
        imagen: imagenFinal,
      });
      setExito("Servicio creado correctamente.");
      reset();
      setImagenSeleccionada(null);
      setImagenExistente("");
      setFuenteImagen("archivo");
      recargar();
    } catch (errorCreacion) {
      setErrorApi(obtenerMensajeError(errorCreacion));
    }
  }

  const mapaEspecialidades = useMemo(
    () => new Map(especialidades.map((item) => [Number(item.id), item.nombre])),
    [especialidades],
  );
  const listaVisible = useMemo(
    () =>
      servicios
        .filter(tieneImagenServicio)
        .filter((item) => esAdmin || item.activo)
        .filter(
          (item) =>
            especialidadFiltro === "todas" || String(item.especialidadId) === especialidadFiltro,
        )
        .filter((item) =>
          `${item.nombre} ${item.descripcion} ${mapaEspecialidades.get(Number(item.especialidadId)) || ""}`
            .toLocaleLowerCase()
            .includes(busqueda.toLocaleLowerCase()),
        )
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    [servicios, esAdmin, especialidadFiltro, busqueda, mapaEspecialidades],
  );

  return (
    <section className="page-shell">
      <div className="mb-8 border-l-4 border-brand-700 bg-brand-950 px-6 py-8 text-white sm:px-10 sm:py-10">
        <p className="eyebrow text-brand-100!">Taller Automotriz KNO</p>
        <h1 className="display-title mt-2 text-3xl sm:text-4xl">Servicios para tu vehículo</h1>
        <p className="mt-3 max-w-2xl text-white/75">
          Compara precio base, duración y especialidad. Consulta antes de reservar.
        </p>
      </div>

      {esAdmin && (
        <details className="surface-card mb-8 p-5 sm:p-6">
          <summary className="cursor-pointer text-xl font-semibold text-slate-900">
            Registrar servicio
          </summary>
          <p className="mt-3 text-sm text-slate-600">
            Puedes organizar tus fotos en la{" "}
            <a
              className="font-semibold text-brand-800 underline"
              href="/images/servicios/README.md"
            >
              carpeta de imágenes de servicios
            </a>{" "}
            y seleccionarlas aquí para subirlas al catálogo.
          </p>
          <Form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(enviar)}>
            <ApiError message={errorApi} />
            {exito && (
              <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800 md:col-span-2">
                {exito}
              </p>
            )}
            <div>
              <label htmlFor="nombreServicio" className="mb-1 block font-medium">
                Nombre *
              </label>
              <input
                id="nombreServicio"
                maxLength={120}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                {...register("nombre", {
                  required: "El nombre es obligatorio.",
                  minLength: {
                    value: 3,
                    message: "Usa al menos 3 caracteres.",
                  },
                  maxLength: { value: 120, message: "Máximo 120 caracteres." },
                })}
              />
              <FieldError>{errores.nombre?.message}</FieldError>
            </div>
            <div>
              <label htmlFor="especialidadId" className="mb-1 block font-medium">
                Especialidad *
              </label>
              <select
                id="especialidadId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                {...register("especialidadId", {
                  required: "Selecciona una especialidad.",
                  setValueAs: (value) => Number(value),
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
              <FieldError>{errores.especialidadId?.message || errorEspecialidades}</FieldError>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="descripcionServicio" className="mb-1 block font-medium">
                Descripción *
              </label>
              <textarea
                id="descripcionServicio"
                rows="3"
                maxLength={500}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                {...register("descripcion", {
                  required: "La descripción es obligatoria.",
                  minLength: {
                    value: 10,
                    message: "Usa al menos 10 caracteres.",
                  },
                  maxLength: { value: 500, message: "Máximo 500 caracteres." },
                })}
              />
              <FieldError>{errores.descripcion?.message}</FieldError>
            </div>
            <div>
              <label htmlFor="precioBase" className="mb-1 block font-medium">
                Precio base (₡) *
              </label>
              <input
                id="precioBase"
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                {...register("precioBase", {
                  required: "El precio es obligatorio.",
                  valueAsNumber: true,
                  min: { value: 0.01, message: "Debe ser mayor a cero." },
                  max: {
                    value: 99999999.99,
                    message: "El precio supera el máximo permitido.",
                  },
                  validate: (value) => Number.isFinite(value) || "Escribe un precio válido.",
                })}
              />
              <FieldError>{errores.precioBase?.message}</FieldError>
            </div>
            <div>
              <label htmlFor="duracionMinutos" className="mb-1 block font-medium">
                Duración (minutos) *
              </label>
              <input
                id="duracionMinutos"
                type="number"
                min="15"
                max="480"
                step="1"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                {...register("duracionMinutos", {
                  required: "La duración es obligatoria.",
                  valueAsNumber: true,
                  min: {
                    value: 15,
                    message: "La duración mínima es 15 minutos.",
                  },
                  max: {
                    value: 480,
                    message: "La duración máxima es 480 minutos.",
                  },
                  validate: (value) => Number.isInteger(value) || "Debe ser un número entero.",
                })}
              />
              <FieldError>{errores.duracionMinutos?.message}</FieldError>
            </div>
            <div className="md:col-span-2">
              <fieldset className="rounded-xl border border-slate-200 p-4">
                <legend className="px-1 font-semibold">Imagen del servicio *</legend>
                <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <label className="inline-flex min-h-11 items-center gap-2">
                    <input
                      type="radio"
                      name="fuenteImagen"
                      value="archivo"
                      checked={fuenteImagen === "archivo"}
                      onChange={() => setFuenteImagen("archivo")}
                    />
                    Subir archivo
                  </label>
                  <label className="inline-flex min-h-11 items-center gap-2">
                    <input
                      type="radio"
                      name="fuenteImagen"
                      value="existente"
                      checked={fuenteImagen === "existente"}
                      onChange={() => {
                        setFuenteImagen("existente");
                        setImagenSeleccionada(null);
                      }}
                    />
                    Elegir una imagen ya guardada
                  </label>
                </div>
                {fuenteImagen === "archivo" ? (
                  <ImagePicker
                    id="imagenServicio"
                    label="Selecciona el archivo"
                    required
                    fieldProps={registroImagen}
                    file={imagenSeleccionada}
                    onFileChange={(archivo) => {
                      setImagenSeleccionada(archivo);
                      if (archivo) setImagenExistente("");
                    }}
                    error={errores.imagen?.message}
                  />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <label className="text-sm font-medium">
                      Imágenes disponibles
                      <select
                        value={imagenExistente}
                        onChange={(evento) => setImagenExistente(evento.target.value)}
                        className="field-control mt-1"
                        required
                      >
                        <option value="">Selecciona una imagen</option>
                        {imagenes.map((nombre) => (
                          <option key={nombre} value={nombre}>
                            {nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                    {imagenExistente && (
                      <img
                        src={obtenerUrlImagen(imagenExistente)}
                        alt={`Vista previa: ${imagenExistente}`}
                        className="h-32 w-32 rounded-lg border border-slate-200 bg-slate-950 object-contain"
                      />
                    )}
                    <ApiError message={errorImagenes} />
                    {imagenes.length === 0 && !errorImagenes && (
                      <p className="text-sm text-muted sm:col-span-2">
                        No hay imágenes guardadas todavía. Puedes subir una nueva.
                      </p>
                    )}
                  </div>
                )}
              </fieldset>
            </div>
            <button
              disabled={
                isSubmitting ||
                cargandoEspecialidades ||
                !especialidades.some((item) => item.activo)
              }
              className="button-primary w-fit disabled:opacity-60 md:col-span-2"
            >
              {isSubmitting ? "Guardando..." : "Crear servicio"}
            </button>
          </Form>
        </details>
      )}

      <div className="surface-card mb-6 grid gap-4 p-4 md:grid-cols-[1fr_260px]">
        <label>
          <span className="mb-1 block text-sm font-semibold">Buscar servicio</span>
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Nombre, descripción o especialidad"
            className="field-control"
          />
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold">Especialidad</span>
          <select
            value={especialidadFiltro}
            onChange={(event) => setEspecialidadFiltro(event.target.value)}
            className="field-control"
          >
            <option value="todas">Todas</option>
            {especialidades
              .filter((item) => item.activo)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
          </select>
        </label>
      </div>
      <ApiError message={error} onRetry={recargar} />
      {!cargando && !error && (
        <p className="mb-4 text-sm text-muted" aria-live="polite">
          {listaVisible.length}{" "}
          {listaVisible.length === 1 ? "servicio encontrado" : "servicios encontrados"}
        </p>
      )}
      {cargando ? (
        <PageLoading />
      ) : error && servicios.length === 0 ? null : listaVisible.length === 0 ? (
        <EmptyState>No hay servicios que coincidan con los filtros.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {listaVisible.map((servicio, index) => (
            <div key={servicio.id} className="flex h-full flex-col">
              <ServicioCard
                servicio={servicio}
                especialidad={mapaEspecialidades.get(Number(servicio.especialidadId))}
                destacado={index === 0}
              />
              {esAdmin && (
                <div className="surface-card px-3 pb-3">
                  <GestionServicio
                    servicio={servicio}
                    especialidades={especialidades}
                    alGuardar={recargar}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

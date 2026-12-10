import { useState } from "react";
import {
  actualizarServicio,
  cambiarEstadoServicio,
  obtenerUrlImagen,
  subirImagenServicio,
} from "../services/servicioService";
import { obtenerMensajeError } from "../utils/auth";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";
import ImagePicker from "./ImagePicker";

export default function GestionServicio({ servicio, especialidades, alGuardar }) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
  const [abierto, setAbierto] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      if (
        imagenSeleccionada &&
        !["image/jpeg", "image/png", "image/webp"].includes(imagenSeleccionada.type)
      ) {
        throw new Error("El archivo debe ser JPG, PNG o WEBP.");
      }
      if (imagenSeleccionada?.size > 2 * 1024 * 1024) {
        throw new Error("La imagen no puede superar 2 MB.");
      }
      const imagen = imagenSeleccionada
        ? await subirImagenServicio(imagenSeleccionada)
        : (servicio.imagen ?? null);
      await actualizarServicio(servicio.id, {
        nombre: String(form.get("nombre")).trim(),
        descripcion: String(form.get("descripcion")).trim(),
        precioBase: Number(form.get("precioBase")),
        duracionMinutos: Number(form.get("duracionMinutos")),
        especialidadId: Number(form.get("especialidadId")),
        imagen,
      });
      setImagenSeleccionada(null);
      setMensaje("Cambios guardados.");
      alGuardar();
    } catch (fallo) {
      setError(obtenerMensajeError(fallo));
    } finally {
      setOcupado(false);
    }
  }

  async function alternar() {
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      await cambiarEstadoServicio(servicio.id, !servicio.activo);
      setMensaje("Estado actualizado.");
      alGuardar();
    } catch (fallo) {
      setError(obtenerMensajeError(fallo));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="mt-2 border-t border-slate-100 pt-2 text-sm">
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        Administrar servicio
      </Button>
      <Dialog
        open={abierto}
        onOpenChange={setAbierto}
        title={`Administrar ${servicio.nombre}`}
        description="Edita los datos actuales del servicio o cambia su estado."
      >
        {error && (
          <p role="alert" className="mb-3 text-red-700">
            {error}
          </p>
        )}
        {mensaje && (
          <p role="status" className="mb-3 text-green-700">
            {mensaje}
          </p>
        )}
        <form onSubmit={guardar} className="grid max-h-[70vh] gap-3 overflow-y-auto pr-1">
          <label>
            Nombre
            <input
              name="nombre"
              required
              minLength="3"
              maxLength="120"
              defaultValue={servicio.nombre}
              className="field-control mt-1"
            />
          </label>
          <label>
            Descripción
            <textarea
              name="descripcion"
              required
              minLength="10"
              maxLength="500"
              defaultValue={servicio.descripcion}
              className="field-control mt-1"
            />
          </label>
          <label>
            Especialidad
            <select
              name="especialidadId"
              defaultValue={servicio.especialidadId}
              required
              className="field-control mt-1"
            >
              {especialidades
                .filter((e) => e.activo)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
            </select>
          </label>
          <ImagePicker
            id={`imagen-servicio-${servicio.id}`}
            label="Cambiar imagen"
            fieldProps={{ name: "imagen" }}
            file={imagenSeleccionada}
            onFileChange={setImagenSeleccionada}
            currentImageUrl={obtenerUrlImagen(servicio)}
          />
          <div className="grid grid-cols-2 gap-2">
            <label>
              Precio
              <input
                name="precioBase"
                type="number"
                min="0.01"
                step="0.01"
                required
                defaultValue={servicio.precioBase}
                className="field-control mt-1"
              />
            </label>
            <label>
              Minutos
              <input
                name="duracionMinutos"
                type="number"
                min="15"
                max="480"
                step="1"
                required
                defaultValue={servicio.duracionMinutos}
                className="field-control mt-1"
              />
            </label>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button disabled={ocupado}>{ocupado ? "Guardando..." : "Guardar cambios"}</Button>
            <Button
              type="button"
              variant="outline"
              disabled={ocupado}
              onClick={() => setAbierto(false)}
            >
              Cerrar
            </Button>
          </div>
        </form>
        <Button
          type="button"
          variant="outline"
          disabled={ocupado}
          onClick={alternar}
          className="mt-3 w-full"
        >
          {servicio.activo ? "Desactivar" : "Activar"} servicio
        </Button>
      </Dialog>
    </div>
  );
}

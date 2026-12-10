import { useState } from "react";
import { actualizarAdicional, cambiarEstadoAdicional } from "../services/adicionalService";
import { obtenerMensajeError } from "../utils/auth";
import { Button } from "./ui/button";

export default function GestionAdicional({ adicional, alGuardar }) {
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [ocupado, setOcupado] = useState(false);
  async function guardar(evento) {
    evento.preventDefault();
    const d = new FormData(evento.currentTarget);
    setError("");
    setExito("");
    setOcupado(true);
    try {
      await actualizarAdicional(adicional.id, {
        nombre: String(d.get("nombre")).trim(),
        descripcion: String(d.get("descripcion")).trim(),
        precio: Number(d.get("precio")),
      });
      setExito("Cambios guardados.");
      alGuardar();
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setOcupado(false);
    }
  }
  async function alternar() {
    setError("");
    setExito("");
    setOcupado(true);
    try {
      await cambiarEstadoAdicional(adicional.id, !adicional.activo);
      setExito("Estado actualizado.");
      alGuardar();
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <details>
      <summary className="cursor-pointer font-medium text-brand-800">Editar</summary>
      <form onSubmit={guardar} className="grid min-w-64 gap-2 p-3">
        <label>
          Nombre
          <input
            name="nombre"
            required
            minLength="3"
            maxLength="120"
            defaultValue={adicional.nombre}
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
            defaultValue={adicional.descripcion}
            className="field-control mt-1"
          />
        </label>
        <label>
          Precio
          <input
            name="precio"
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            required
            defaultValue={adicional.precio}
            className="field-control mt-1"
          />
        </label>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        {exito && (
          <p role="status" className="text-green-700">
            {exito}
          </p>
        )}
        <Button disabled={ocupado}>Guardar</Button>
        <Button disabled={ocupado} onClick={alternar} type="button" variant="outline">
          {adicional.activo ? "Desactivar" : "Activar"}
        </Button>
      </form>
    </details>
  );
}

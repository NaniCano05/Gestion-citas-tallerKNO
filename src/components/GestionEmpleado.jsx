import { useMemo, useState } from "react";
import { actualizarEmpleado, cambiarEstadoEmpleado } from "../services/empleadoService";
import { obtenerMensajeError } from "../utils/auth";
import { Button } from "./ui/button";

export default function GestionEmpleado({ empleado, especialidades, servicios, alGuardar }) {
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [especialidadId, setEspecialidadId] = useState(String(empleado.especialidadId));
  const opciones = useMemo(() => {
    const disponibles = new Map(
      [...servicios, ...(empleado.servicios || [])].map((servicio) => [servicio.id, servicio]),
    );
    return [...disponibles.values()].filter(
      (servicio) => Number(servicio.especialidadId) === Number(especialidadId),
    );
  }, [servicios, empleado.servicios, especialidadId]);
  async function guardar(evento) {
    evento.preventDefault();
    const d = new FormData(evento.currentTarget);
    setError("");
    setExito("");
    setOcupado(true);
    try {
      await actualizarEmpleado(empleado.id, {
        usuarioId: Number(empleado.usuarioId),
        especialidadId: Number(d.get("especialidadId")),
        codigoEmpleado: String(d.get("codigoEmpleado")).trim(),
        descripcion: String(d.get("descripcion")).trim() || null,
        servicioIds: d.getAll("servicioIds").map(Number),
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
      await cambiarEstadoEmpleado(empleado.id, !empleado.activo);
      setExito("Estado actualizado.");
      alGuardar();
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <details className="mt-2">
      <summary className="cursor-pointer font-medium text-brand-800">Administrar</summary>
      <form onSubmit={guardar} className="mt-2 grid min-w-64 gap-2">
        <label>
          Código
          <input
            name="codigoEmpleado"
            required
            minLength="3"
            maxLength="30"
            pattern="[A-Za-z0-9_-]+"
            defaultValue={empleado.codigoEmpleado}
            className="field-control mt-1"
          />
        </label>
        <label>
          Especialidad
          <select
            name="especialidadId"
            required
            value={especialidadId}
            onChange={(e) => setEspecialidadId(e.target.value)}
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
        <label>
          Descripción
          <input
            name="descripcion"
            minLength="3"
            maxLength="500"
            defaultValue={empleado.descripcion || ""}
            className="field-control mt-1"
          />
        </label>
        <label>
          Servicios
          <select
            name="servicioIds"
            multiple
            required
            size="4"
            defaultValue={empleado.servicios?.map((s) => String(s.id)) || []}
            className="field-control mt-1"
          >
            {opciones.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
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
          {empleado.activo ? "Desactivar" : "Activar"}
        </Button>
      </form>
    </details>
  );
}

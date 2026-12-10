import apiClient, { getDedupe } from "../api/apiClient";

export async function listarServicios() {
  const respuesta = await apiClient.get("/servicios");
  return respuesta.data.data;
}

export async function obtenerServicio(id) {
  const respuesta = await apiClient.get(`/servicios/${id}`);
  return respuesta.data.data;
}

export async function listarServiciosActivos() {
  const respuesta = await getDedupe("/servicios/activos", {
    timeout: 10000,
  });
  return respuesta.data.data.filter(tieneImagenServicio);
}

export async function listarEspecialidades() {
  const respuesta = await apiClient.get("/especialidades");
  return respuesta.data.data;
}

export async function crearServicio(datos) {
  const respuesta = await apiClient.post("/servicios", datos);
  return respuesta.data.data;
}

export async function actualizarServicio(id, datos) {
  const respuesta = await apiClient.put(`/servicios/${id}`, datos);
  return respuesta.data.data;
}

export async function cambiarEstadoServicio(id, activo) {
  const respuesta = await apiClient.patch(`/servicios/${id}/estado`, {
    activo,
  });
  return respuesta.data.data;
}

export async function subirImagenServicio(file) {
  const formData = new FormData();
  formData.append("image", file);
  const respuesta = await apiClient.post("/images/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return respuesta.data.fileName;
}

export async function listarImagenes() {
  const respuesta = await apiClient.get("/images/files");
  return Array.isArray(respuesta.data) ? respuesta.data : [];
}

const IMAGENES_POR_TIPO = [
  {
    coincide: /revisi[oó]n general|pre[- ]?dekra|inspecci[oó]n/i,
    archivo: "01_revision_general_pre_dekra.jpg",
  },
  { coincide: /aceite mineral/i, archivo: "02_aceite_mineral_filtro.jpg" },
  { coincide: /aceite sint[eé]tico/i, archivo: "03_aceite_sintetico_filtro.jpg" },
  {
    coincide: /sistema el[eé]ctrico/i,
    archivo: "04_diagnostico_sistema_electrico.jpg",
  },
  {
    coincide: /bater[ií]a y alternador/i,
    archivo: "05_revision_bateria_alternador.jpg",
  },
  {
    coincide: /sistema de arranque/i,
    archivo: "06_reparacion_sistema_arranque.jpg",
  },
  { coincide: /esc[aá]ner/i, archivo: "07_diagnostico_escaner.jpg" },
  { coincide: /sensores/i, archivo: "08_diagnostico_sensores.jpg" },
  {
    coincide: /programaci[oó]n de m[oó]dulo/i,
    archivo: "09_programacion_modulo.jpg",
  },
  { coincide: /buj[ií]as/i, archivo: "10_cambio_bujias.jpg" },
  {
    coincide: /refrigerante|coolant/i,
    archivo: "11_cambio_refrigerante_coolant.jpg",
  },
  {
    coincide: /kit de distribuci[oó]n|faja/i,
    archivo: "12_kit_distribucion_faja.jpg",
  },
  {
    coincide: /diagn[oó]stico de transmisi[oó]n/i,
    archivo: "13_diagnostico_transmision_automatica.jpg",
  },
  {
    coincide: /aceite de transmisi[oó]n/i,
    archivo: "14_aceite_transmision_automatica.jpg",
  },
  {
    coincide: /reparaci[oó]n de transmisi[oó]n/i,
    archivo: "15_reparacion_transmision_automatica.jpg",
  },
];

export function tieneImagenServicio(servicio) {
  if (typeof servicio === "string") return Boolean(servicio.trim());
  if (!servicio || typeof servicio !== "object") return false;
  if (typeof servicio.imagen === "string" && servicio.imagen.trim()) return true;
  return IMAGENES_POR_TIPO.some(({ coincide }) => coincide.test(servicio.nombre || ""));
}

export function obtenerUrlImagen(imagenOServicio) {
  const nombre = typeof imagenOServicio === "string" ? imagenOServicio : imagenOServicio?.imagen;
  if (!nombre && typeof imagenOServicio === "object" && imagenOServicio) {
    const imagen = IMAGENES_POR_TIPO.find(({ coincide }) =>
      coincide.test(imagenOServicio.nombre || ""),
    );
    return imagen ? `/images/servicios/${imagen.archivo}` : "";
  }
  if (!nombre) return "";
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
  return `${apiUrl}/images/download/${encodeURIComponent(nombre)}`;
}

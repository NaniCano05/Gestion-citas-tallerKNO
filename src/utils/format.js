const moneda = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
});

export function fechaLocalISO(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function formatoMoneda(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? moneda.format(numero) : "—";
}

export function formatoDuracion(minutos) {
  const numero = Number(minutos);
  if (!Number.isFinite(numero)) return "—";
  const horas = Math.floor(numero / 60);
  const resto = numero % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

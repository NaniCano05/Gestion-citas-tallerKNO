/**
 * Carga adicional, solo para la base de desarrollo de Taller Automotriz KNO.
 * Prepara el roster de cinco empleados con tres servicios asignados a cada uno.
 * No cambia los empleados que no estén incluidos en este roster.
 * El backend y el esquema deben estar instalados y generados antes de ejecutar.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requireBackend = createRequire(path.join(raiz, "Backend", "api", "package.json"));
const dotenv = requireBackend("dotenv");
const { PrismaMariaDb } = requireBackend("@prisma/adapter-mariadb");
const { PrismaClient } = requireBackend("./generated/prisma/client");
const bcrypt = requireBackend("bcryptjs");

dotenv.config({ path: path.join(raiz, "Backend", "api", ".env") });

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });

const empleadosIniciales = [
  { codigo: "001", nombre: "Alexander", apellidos: "Alfaro", especialidad: "Mecánica general", servicios: [
    { nombre: "Revisión general por puntos / pre-DEKRA", precioBase: 15000, duracionMinutos: 60 },
    { nombre: "Cambio de aceite mineral + filtro", precioBase: 23800, duracionMinutos: 60 },
    { nombre: "Cambio de aceite sintético + filtro", precioBase: 40000, duracionMinutos: 75 },
  ] },
  { codigo: "002", nombre: "Deiner", apellidos: "Dávila", especialidad: "Electricidad automotriz", servicios: [
    { nombre: "Diagnóstico del sistema eléctrico", precioBase: 18000, duracionMinutos: 60 },
    { nombre: "Revisión de batería y alternador", precioBase: 12000, duracionMinutos: 45 },
    { nombre: "Reparación del sistema de arranque", precioBase: 35000, duracionMinutos: 90 },
  ] },
  { codigo: "003", nombre: "María José", apellidos: "Agüero Vindas", especialidad: "Diagnóstico electrónico", servicios: [
    { nombre: "Diagnóstico con escáner automotriz", precioBase: 15000, duracionMinutos: 60 },
    { nombre: "Diagnóstico electrónico de sensores", precioBase: 20000, duracionMinutos: 75 },
    { nombre: "Programación de módulo electrónico", precioBase: 45000, duracionMinutos: 120 },
  ] },
  { codigo: "004", nombre: "Justin", apellidos: "Obando Rojas", especialidad: "Mecánica de motores", servicios: [
    { nombre: "Cambio de bujías (juego de 4)", precioBase: 35000, duracionMinutos: 90 },
    { nombre: "Cambio de refrigerante (coolant)", precioBase: 22000, duracionMinutos: 60 },
    { nombre: "Cambio de kit de distribución (faja)", precioBase: 125000, duracionMinutos: 240 },
  ] },
  { codigo: "005", nombre: "Leynor", apellidos: "Alfaro Matamoros", especialidad: "Transmisiones automáticas", servicios: [
    { nombre: "Diagnóstico de transmisión automática", precioBase: 25000, duracionMinutos: 60 },
    { nombre: "Cambio de aceite de transmisión automática", precioBase: 45000, duracionMinutos: 120 },
    { nombre: "Reparación de transmisión automática", precioBase: 150000, duracionMinutos: 300 },
  ] },
  { codigo: "006", nombre: "Damaris", apellidos: "Solano Alfaro", especialidad: "Transmisiones automáticas", servicios: [
    { nombre: "Cambio de bujías (juego de 4)", precioBase: 35000, duracionMinutos: 90 },
    { nombre: "Cambio de refrigerante (coolant)", precioBase: 22000, duracionMinutos: 60 },
    { nombre: "Cambio de kit de distribución (faja)", precioBase: 125000, duracionMinutos: 240 },
  ] },
];

const adicionalesIniciales = [
  ["Lavado exterior", "Lavado exterior del vehículo.", 4500],
  ["Lavado de motor", "Limpieza exterior segura del compartimento del motor.", 8500],
  ["Aspirado interior", "Aspirado de alfombras y asientos.", 5000],
  ["Desinfección interior", "Desinfección de superficies interiores.", 6500],
  ["Pulido de faros", "Restauración superficial de faros delanteros.", 12000],
  ["Revisión rápida de batería", "Comprobación complementaria de batería y carga.", 3500],
  ["Balanceo de ruedas", "Balanceo complementario de las ruedas.", 10000],
  ["Revisión de fluidos", "Comprobación visual de niveles de fluidos.", 3000],
];

const horariosIniciales = [
  ...["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"].map((dia) => ({ dia, inicio: "07:00", fin: "17:00" })),
  { dia: "Sábado", inicio: "09:00", fin: "15:00" },
  { dia: "Domingo", inicio: "09:00", fin: "15:00" },
];
const horaTime = (hora) => new Date(`1970-01-01T${hora}:00.000Z`);
const fechaDate = (fecha) => new Date(`${fecha}T00:00:00.000Z`);

function fechaAbierta(diasDesdeHoy, direccion = 1) {
  const fecha = new Date();
  fecha.setUTCHours(0, 0, 0, 0);
  fecha.setUTCDate(fecha.getUTCDate() + diasDesdeHoy);
  while (fecha.getUTCDay() === 0) fecha.setUTCDate(fecha.getUTCDate() + direccion);
  return fecha.toISOString().slice(0, 10);
}

async function crearSiNoExiste(modelo, where, data) {
  const existente = await modelo.findFirst({ where });
  return existente || modelo.create({ data });
}

async function main() {
  const [rolEmpleado, rolCliente, administrador] = await Promise.all([
    prisma.rol.findUnique({ where: { nombre: "Empleado" } }),
    prisma.rol.findUnique({ where: { nombre: "Cliente" } }),
    prisma.usuario.findUnique({ where: { correo: "admin@citas.com" } }),
  ]);
  if (!rolEmpleado || !rolCliente || !administrador) {
    throw new Error("Primero ejecuta el seeder base del API; deben existir los roles y admin@citas.com.");
  }

  const especialidades = new Map();
  for (const datos of empleadosIniciales) {
    const especialidad = await prisma.especialidad.upsert({
      where: { nombre: datos.especialidad },
      update: {},
      create: { nombre: datos.especialidad, descripcion: `Especialidad automotriz de ${datos.especialidad.toLocaleLowerCase("es")}.`, activo: true },
    });
    if (!especialidad.activo) throw new Error(`La especialidad ${datos.especialidad} está inactiva; no se cambió.`);
    especialidades.set(datos.especialidad, especialidad);
  }

  const serviciosPorCodigo = new Map();
  for (let indice = 0; indice < empleadosIniciales.length; indice += 1) {
    const empleado = empleadosIniciales[indice];
    const especialidad = especialidades.get(empleado.especialidad);
    const servicios = [];
    for (const datosServicio of empleado.servicios) {
      const { nombre, precioBase, duracionMinutos } = datosServicio;
      const servicio = await prisma.servicio.upsert({
        where: { nombre },
        update: {},
        create: {
          nombre,
          descripcion: `${nombre} realizado por el área de ${empleado.especialidad.toLocaleLowerCase("es")}.`,
          precioBase,
          duracionMinutos,
          especialidadId: especialidad.id,
          imagen: null,
          activo: true,
        },
      });
      if (!servicio.activo) throw new Error(`El servicio ${nombre} está inactivo; no se cambió.`);
      if (servicio.especialidadId !== especialidad.id) {
        throw new Error(`El servicio ${nombre} ya existe con otra especialidad; no se asignó a ${empleado.especialidad}.`);
      }
      servicios.push(servicio);
    }
    serviciosPorCodigo.set(empleado.codigo, servicios);
  }

  for (const [nombre, descripcion, precio] of adicionalesIniciales) {
    await prisma.servicioAdicional.upsert({
      where: { nombre }, update: {},
      create: { nombre, descripcion, precio, activo: true },
    });
  }

  const contrasenaEmpleado = await bcrypt.hash("Empleado123", 10);
  const cuentasEmpleado = [];
  for (const datos of empleadosIniciales) {
    const correo = `empleado${datos.codigo}@tallerkno.test`;
    let usuario = await prisma.usuario.findUnique({ where: { correo }, include: { rol: true } });
    if (!usuario) {
      usuario = await prisma.usuario.create({
        data: {
          nombre: datos.nombre,
          primerApellido: datos.apellidos.split(" ")[0],
          segundoApellido: datos.apellidos.split(" ").slice(1).join(" ") || null,
          correo,
          telefono: null,
          passwordHash: contrasenaEmpleado,
          activo: true,
          rolId: rolEmpleado.id,
        },
        include: { rol: true },
      });
    } else if (usuario.rol.nombre !== "Empleado" || !usuario.activo) {
      throw new Error(`La cuenta ${correo} ya existe inactiva o con otro rol; no se modificó.`);
    }

    const empleadoExistente = await prisma.empleado.findUnique({ where: { codigoEmpleado: datos.codigo } });
    if (empleadoExistente && empleadoExistente.usuarioId !== usuario.id) {
      throw new Error(`El código ${datos.codigo} ya pertenece a otra cuenta; no se modificó.`);
    }
    const servicios = serviciosPorCodigo.get(datos.codigo);
    const empleado = await prisma.empleado.upsert({
      where: { codigoEmpleado: datos.codigo },
      update: { servicios: { set: servicios.map(({ id }) => ({ id })) } },
      create: {
        usuarioId: usuario.id,
        especialidadId: especialidades.get(datos.especialidad).id,
        codigoEmpleado: datos.codigo,
        descripcion: `Técnico de ${datos.especialidad.toLocaleLowerCase("es")}.`,
        activo: true,
        servicios: { connect: servicios.map(({ id }) => ({ id })) },
      },
    });
    if (!empleado.activo) throw new Error(`El empleado ${datos.codigo} está inactivo; no se cambió.`);
    cuentasEmpleado.push({ correo, codigo: empleado.codigoEmpleado });
  }

  if (process.argv.includes("--solo-empleados")) {
    console.log("Se prepararon los cinco empleados del roster y sus asignaciones de servicios.");
    console.log(`Servicios preparados: ${new Set(empleadosIniciales.flatMap((item) => item.servicios.map(({ nombre }) => nombre))).size}.`);
    console.log("No se cambiaron otros empleados ni se desactivaron servicios existentes.");
    return;
  }

  const contrasenaCliente = await bcrypt.hash("Cliente123", 10);
  const clientes = [];
  for (const [nombre, apellido, correo, telefono] of [
    ["Valeria", "Rojas Mora", "cliente1@tallerkno.test", "88880001"],
    ["Daniel", "Vargas Solís", "cliente2@tallerkno.test", "88880002"],
  ]) {
    let cliente = await prisma.usuario.findUnique({ where: { correo }, include: { rol: true } });
    if (!cliente) {
      cliente = await prisma.usuario.create({
        data: { nombre, primerApellido: apellido.split(" ")[0], segundoApellido: apellido.split(" ").slice(1).join(" "), correo, telefono, passwordHash: contrasenaCliente, activo: true, rolId: rolCliente.id },
        include: { rol: true },
      });
    } else if (cliente.rol.nombre !== "Cliente" || !cliente.activo) {
      throw new Error(`La cuenta ${correo} ya existe inactiva o con otro rol; no se modificó.`);
    }
    clientes.push(cliente);
  }

  for (const { dia: nombre, inicio, fin } of horariosIniciales) {
    const dia = await prisma.diaSemana.findUnique({ where: { nombre } });
    if (!dia) throw new Error(`Falta el día ${nombre}; ejecuta primero el seeder base.`);
    const horariosExistentes = await prisma.horarioAtencion.findMany({ where: { diaSemanaId: dia.id, activo: true } });
    const horarioSolicitadoExiste = horariosExistentes.some((horario) =>
      horario.horaInicio.getUTCHours() === Number(inicio.slice(0, 2))
      && horario.horaInicio.getUTCMinutes() === Number(inicio.slice(3, 5))
      && horario.horaFin.getUTCHours() === Number(fin.slice(0, 2))
      && horario.horaFin.getUTCMinutes() === Number(fin.slice(3, 5)));
    if (horarioSolicitadoExiste) continue;
    if (horariosExistentes.length) {
      throw new Error(`El día ${nombre} ya tiene horarios activos distintos de ${inicio}–${fin}; no se modificaron. Ajusta ese día desde el módulo de horarios y vuelve a ejecutar.`);
    }
    await prisma.horarioAtencion.upsert({
      where: { diaSemanaId_horaInicio_horaFin: { diaSemanaId: dia.id, horaInicio: horaTime(inicio), horaFin: horaTime(fin) } },
      update: {},
      create: { diaSemanaId: dia.id, horaInicio: horaTime(inicio), horaFin: horaTime(fin), activo: true },
    });
  }

  const tipos = new Map();
  for (const nombre of ["General del establecimiento", "Específica de empleado", "Parcial por horas", "Día completo"]) {
    const tipo = await prisma.tipoRestriccionHorario.findUnique({ where: { nombre } });
    if (!tipo) throw new Error(`Falta el tipo de restricción “${nombre}”; ejecuta primero el seeder base.`);
    tipos.set(nombre, tipo);
  }
  const filasRestriccion = [
    { tipo: "General del establecimiento", empleado: null, offset: 10, inicio: null, fin: null, todo: true, motivo: "Feriado del establecimiento" },
    { tipo: "General del establecimiento", empleado: null, offset: 11, inicio: "12:00", fin: "14:00", todo: false, motivo: "Cierre especial del taller" },
    { tipo: "Específica de empleado", empleado: 0, offset: 12, inicio: "09:00", fin: "11:00", todo: false, motivo: "Capacitación técnica" },
    { tipo: "Específica de empleado", empleado: 1, offset: 13, inicio: "13:00", fin: "15:00", todo: false, motivo: "Cita personal" },
    { tipo: "Específica de empleado", empleado: 2, offset: 14, inicio: null, fin: null, todo: true, motivo: "Permiso de día completo" },
    { tipo: "Parcial por horas", empleado: null, offset: 15, inicio: "10:00", fin: "12:00", todo: false, motivo: "Mantenimiento del local" },
    { tipo: "Parcial por horas", empleado: 3, offset: 16, inicio: "14:00", fin: "16:00", todo: false, motivo: "Revisión de herramientas" },
    { tipo: "Día completo", empleado: null, offset: 17, inicio: null, fin: null, todo: true, motivo: "Cierre de inventario" },
  ];
  const empleadosCreados = await prisma.empleado.findMany({ where: { codigoEmpleado: { in: empleadosIniciales.map((item) => item.codigo) } } });
  for (const restriccion of filasRestriccion) {
    const fecha = fechaAbierta(restriccion.offset);
    const empleadoId = restriccion.empleado === null ? null : empleadosCreados.find((item) => item.codigoEmpleado === empleadosIniciales[restriccion.empleado].codigo).id;
    const where = { tipoRestriccionId: tipos.get(restriccion.tipo).id, empleadoId, fecha: fechaDate(fecha), todoElDia: restriccion.todo, motivo: restriccion.motivo };
    const existente = await prisma.restriccionHorario.findFirst({ where });
    if (existente) continue;
    const conflictoRestriccion = await prisma.restriccionHorario.findFirst({
      where: { fecha: where.fecha, activo: true, OR: [{ empleadoId: null }, ...(empleadoId === null ? [] : [{ empleadoId }])] },
    });
    if (conflictoRestriccion) throw new Error(`Ya hay una restricción para ${fecha}; revisa la fecha antes de continuar.`);
    await crearSiNoExiste(prisma.restriccionHorario, where, {
      ...where,
      horaInicio: restriccion.inicio ? horaTime(restriccion.inicio) : null,
      horaFin: restriccion.fin ? horaTime(restriccion.fin) : null,
      activo: true,
    });
  }

  const estados = new Map();
  for (const nombre of ["Pendiente", "Confirmada", "Finalizada", "Cancelada"]) {
    const estado = await prisma.estadoCita.findUnique({ where: { nombre } });
    if (!estado || !estado.activo) throw new Error(`Falta el estado activo ${nombre}; ejecuta primero el seeder base.`);
    estados.set(nombre, estado);
  }
  const citaIniciales = [
    ...[0, 1, 2, 3].map((empleado, indice) => ({ grupo: "Pendiente", empleado, cliente: indice % 2, dias: 1, hora: "09:00" })),
    ...[0, 1, 2, 3].map((empleado, indice) => ({ grupo: "Confirmada", empleado, cliente: (indice + 1) % 2, dias: 2, hora: "10:00" })),
    ...[0, 1, 2].map((empleado, indice) => ({ grupo: "Finalizada", empleado, cliente: indice % 2, dias: -2, hora: "09:00" })),
    ...[2, 3].map((empleado, indice) => ({ grupo: "Cancelada", empleado, cliente: (indice + 1) % 2, dias: -3, hora: "11:00" })),
  ];
  const adicionales = await prisma.servicioAdicional.findMany({ where: { nombre: { in: adicionalesIniciales.map(([nombre]) => nombre) } }, orderBy: { nombre: "asc" } });

  for (let indice = 0; indice < citaIniciales.length; indice += 1) {
    const caso = citaIniciales[indice];
    const datosEmpleado = empleadosIniciales[caso.empleado];
    const empleado = empleadosCreados.find((item) => item.codigoEmpleado === datosEmpleado.codigo);
    const servicios = serviciosPorCodigo.get(datosEmpleado.codigo);
    const servicio = servicios[indice % servicios.length];
    const fecha = fechaAbierta(caso.dias, caso.dias < 0 ? -1 : 1);
    const horaInicio = caso.hora;
    const [h, m] = horaInicio.split(":").map(Number);
    const horaFin = `${String(Math.floor((h * 60 + m + servicio.duracionMinutos) / 60)).padStart(2, "0")}:${String((h * 60 + m + servicio.duracionMinutos) % 60).padStart(2, "0")}`;
    const extra = caso.grupo === "Pendiente" && indice === 0 ? adicionales.slice(0, 2) : [];
    const costoAdicionales = extra.reduce((total, item) => total + Number(item.precio), 0);
    const horaFinDate = horaTime(horaFin);
    const where = { empleadoId: empleado.id, fecha: fechaDate(fecha), horaInicio: horaTime(horaInicio), clienteId: clientes[caso.cliente].id };
    const existente = await prisma.cita.findFirst({ where });
    if (existente) continue;
    const diaSemana = fechaDate(fecha).getUTCDay() || 7;
    const horarios = await prisma.horarioAtencion.findMany({ where: { activo: true, diaSemana: { numeroOrden: diaSemana } } });
    const inicioMinutos = h * 60 + m;
    const finMinutos = inicioMinutos + servicio.duracionMinutos;
    const horarioDisponible = horarios.some((horario) => {
      const inicioAtencion = horario.horaInicio.getUTCHours() * 60 + horario.horaInicio.getUTCMinutes();
      const finAtencion = horario.horaFin.getUTCHours() * 60 + horario.horaFin.getUTCMinutes();
      return inicioMinutos >= inicioAtencion && finMinutos <= finAtencion;
    });
    if (!horarioDisponible) throw new Error(`La cita de prueba ${datosEmpleado.codigo} queda fuera del horario registrado para ${fecha}.`);
    const restriccionCita = await prisma.restriccionHorario.findFirst({
      where: { fecha: fechaDate(fecha), activo: true, OR: [{ empleadoId: null }, { empleadoId: empleado.id }] },
    });
    if (restriccionCita) throw new Error(`La fecha ${fecha} ya tiene una restricción aplicable a ${datosEmpleado.codigo}; no se creó una cita en conflicto.`);
    const conflictoCita = await prisma.cita.findFirst({
      where: {
        empleadoId: empleado.id,
        fecha: fechaDate(fecha),
        estadoCita: { bloqueaDisponibilidad: true },
        horaInicio: { lt: horaFinDate },
        horaFin: { gt: horaTime(horaInicio) },
      },
    });
    if (conflictoCita) throw new Error(`Ya hay una cita que se traslapa con ${datosEmpleado.codigo} el ${fecha}; no se agregó otra.`);
    await prisma.cita.create({
      data: {
        ...where,
        servicioId: servicio.id,
        estadoCitaId: estados.get(caso.grupo).id,
        creadoPorUsuarioId: administrador.id,
        horaFin: horaFinDate,
        duracionMinutos: servicio.duracionMinutos,
        precioServicio: Number(servicio.precioBase),
        costoAdicionales,
        costoTotal: Number(servicio.precioBase) + costoAdicionales,
        observaciones: caso.grupo === "Pendiente" && indice === 0 ? "Cita de prueba editable con servicios adicionales." : "Registro inicial para prácticas del proyecto.",
        motivoCancelacion: caso.grupo === "Cancelada" ? "Cancelación de prueba del proyecto." : null,
        adicionales: extra.length ? { connect: extra.map(({ id }) => ({ id })) } : undefined,
      },
    });
  }

  console.log("Datos iniciales KNO cargados sin borrar registros existentes.");
  const totalServicios = new Set(empleadosIniciales.flatMap((item) => item.servicios.map(({ nombre }) => nombre))).size;
  console.log(`Empleados preparados: ${cuentasEmpleado.length}. Servicios: ${totalServicios}. Adicionales: ${adicionalesIniciales.length}. Restricciones: ${filasRestriccion.length}. Citas: ${citaIniciales.length}.`);
  console.log(`Cuentas de empleados: ${cuentasEmpleado.map(({ correo }) => correo).join(", ")}; contraseña: Empleado123.`);
  console.log("Cuentas de clientes: cliente1@tallerkno.test y cliente2@tallerkno.test; contraseña: Cliente123.");
  console.log("Horario previsto: lunes a viernes 07:00–17:00 y sábado y domingo 09:00–15:00.");
}

main()
  .catch((error) => {
    console.error("No se pudieron cargar los datos iniciales:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

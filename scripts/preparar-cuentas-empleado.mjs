/**
 * Prepara cuentas iniciales de empleados sin ficha laboral asociada.
 * Permite completar la ficha desde el formulario de Administración.
 * Solo inserta datos iniciales; no modifica el Backend ni el esquema.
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

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 5,
  }),
});

const cuentasIniciales = [
  {
    nombre: "Damaris",
    primerApellido: "Solano",
    correo: "damasola@tallerkno.com",
  },
  {
    nombre: "Técnico de prueba",
    primerApellido: "Uno",
    correo: "tecnico1@tallerkno.test",
  },
  {
    nombre: "Técnico de prueba",
    primerApellido: "Dos",
    correo: "tecnico2@tallerkno.test",
  },
];

async function prepararCuentas() {
  const rolEmpleado = await prisma.rol.findUnique({ where: { nombre: "Empleado" } });
  if (!rolEmpleado) {
    throw new Error("No existe el rol Empleado. Ejecuta primero el seeder base del API.");
  }

  const passwordHash = await bcrypt.hash("Empleado123", 10);
  for (const cuenta of cuentasIniciales) {
    const existente = await prisma.usuario.findUnique({
      where: { correo: cuenta.correo },
      include: { rol: true, empleado: true },
    });

    if (existente) {
      if (existente.rol?.nombre !== "Empleado" || !existente.activo) {
        console.error(`Se omitió ${cuenta.correo}: ya existe con otro rol o está inactiva.`);
        process.exitCode = 1;
        continue;
      }
      if (existente.empleado) {
        console.log(`Se omitió ${cuenta.correo}: ya tiene ficha laboral.`);
        continue;
      }
    }

    const usuario = existente || await prisma.usuario.create({
        data: {
          ...cuenta,
          segundoApellido: null,
          telefono: null,
          passwordHash,
          activo: true,
          rolId: rolEmpleado.id,
        },
      });

    console.log(
      `Cuenta activa sin ficha: ID ${usuario.id} · ${cuenta.nombre} ${cuenta.primerApellido} · ${cuenta.correo}`,
    );
  }
}

try {
  await prepararCuentas();
} catch (error) {
  console.error("No se pudieron preparar las cuentas iniciales de empleados:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

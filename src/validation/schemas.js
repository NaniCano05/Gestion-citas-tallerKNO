import { z } from "zod";

export const correoSchema = z
  .string()
  .trim()
  .min(1, "El correo es obligatorio.")
  .email("Escribe un correo válido.")
  .max(150, "El correo no puede superar 150 caracteres.");
export const passwordLoginSchema = z
  .string()
  .min(1, "La contraseña es obligatoria.")
  .max(100, "La contraseña no puede superar 100 caracteres.");
export const nombreClienteSchema = z
  .string()
  .trim()
  .min(2, "El nombre debe tener al menos 2 caracteres.")
  .max(100, "El nombre no puede superar 100 caracteres.");
export const telefonoClienteSchema = z
  .string()
  .trim()
  .min(8, "El teléfono es obligatorio y debe tener al menos 8 caracteres.")
  .max(25, "El teléfono no puede superar 25 caracteres.")
  .regex(/^[0-9+\-()\s]+$/, "Escribe un teléfono con números, espacios, +, paréntesis o guiones.");
const telefonoOpcionalClienteSchema = z.union([telefonoClienteSchema, z.literal("")]);
const idFormularioSchema = z.string().regex(/^[1-9]\d*$/, "Selecciona una opción válida.");
const horaFormularioSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Escribe una hora válida.");
export const passwordRegistroSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(100, "La contraseña no puede superar 100 caracteres.")
  .regex(/[A-Z]/, "Incluye al menos una mayúscula.")
  .regex(/[a-z]/, "Incluye al menos una minúscula.")
  .regex(/[0-9]/, "Incluye al menos un número.");
export const clienteRegistroSchema = z.object({
  nombre: nombreClienteSchema,
  primerApellido: nombreClienteSchema,
  segundoApellido: z
    .string()
    .trim()
    .max(100, "El segundo apellido no puede superar 100 caracteres."),
  correo: correoSchema,
  telefono: telefonoOpcionalClienteSchema,
  password: passwordRegistroSchema,
});

export const horarioAtencionSchema = z
  .object({
    diaSemanaId: idFormularioSchema,
    horaInicio: horaFormularioSchema,
    horaFin: horaFormularioSchema,
  })
  .refine((datos) => datos.horaInicio < datos.horaFin, {
    path: ["horaFin"],
    message: "La hora de fin debe ser mayor que la hora de inicio.",
  });

export const restriccionHorarioSchema = z
  .object({
    tipoRestriccionId: idFormularioSchema,
    empleadoId: z.union([idFormularioSchema, z.literal("")]),
    fecha: z.iso.date("Selecciona una fecha válida."),
    horaInicio: z.union([horaFormularioSchema, z.literal("")]),
    horaFin: z.union([horaFormularioSchema, z.literal("")]),
    todoElDia: z.boolean(),
    motivo: z
      .string()
      .trim()
      .min(5, "El motivo debe tener al menos 5 caracteres.")
      .max(255, "El motivo no puede superar 255 caracteres."),
  })
  .superRefine((datos, contexto) => {
    if (datos.todoElDia) {
      if (datos.horaInicio || datos.horaFin) {
        contexto.addIssue({
          code: "custom",
          path: ["horaInicio"],
          message: "Las horas deben quedar vacías cuando la restricción aplica todo el día.",
        });
      }
      return;
    }

    if (!datos.horaInicio) {
      contexto.addIssue({
        code: "custom",
        path: ["horaInicio"],
        message: "La hora de inicio es obligatoria.",
      });
    }
    if (!datos.horaFin) {
      contexto.addIssue({
        code: "custom",
        path: ["horaFin"],
        message: "La hora de fin es obligatoria.",
      });
    }
    if (datos.horaInicio && datos.horaFin && datos.horaInicio >= datos.horaFin) {
      contexto.addIssue({
        code: "custom",
        path: ["horaFin"],
        message: "La hora de fin debe ser mayor que la hora de inicio.",
      });
    }
  });

export const citaSolicitudSchema = z.object({
  clienteId: idFormularioSchema,
  nombre: nombreClienteSchema,
  correo: correoSchema,
  telefono: telefonoOpcionalClienteSchema,
  servicioId: idFormularioSchema,
  fecha: z.iso
    .date("Selecciona una fecha válida.")
    .refine(
      (valor) =>
        valor >=
        new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
      "La fecha no puede ser pasada.",
    ),
  horaInicio: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Selecciona una hora disponible."),
});

export function mensajeValidacion(schema, valor) {
  const resultado = schema.safeParse(valor);
  return resultado.success ? true : resultado.error.issues[0]?.message || "Revisa este dato.";
}

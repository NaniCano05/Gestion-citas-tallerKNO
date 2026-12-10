import assert from "node:assert/strict";
import test from "node:test";
import { horarioAtencionSchema, restriccionHorarioSchema } from "./schemas.js";

test("un horario requiere un día y un rango de tiempo en orden", () => {
  const horario = { diaSemanaId: "1", horaInicio: "08:00", horaFin: "17:00" };
  assert.equal(horarioAtencionSchema.safeParse(horario).success, true);
  assert.equal(horarioAtencionSchema.safeParse({ ...horario, horaFin: "08:00" }).success, false);
  assert.equal(horarioAtencionSchema.safeParse({ ...horario, diaSemanaId: "" }).success, false);
});

test("una restricción de día completo no envía horas y admite el alcance general", () => {
  const restriccion = {
    tipoRestriccionId: "2",
    empleadoId: "",
    fecha: "2026-12-25",
    horaInicio: "",
    horaFin: "",
    todoElDia: true,
    motivo: "Cierre por feriado",
  };

  assert.equal(restriccionHorarioSchema.safeParse(restriccion).success, true);
  assert.equal(
    restriccionHorarioSchema.safeParse({ ...restriccion, horaInicio: "08:00" }).success,
    false,
  );
});

test("una restricción por horas requiere rango y motivo válidos", () => {
  const restriccion = {
    tipoRestriccionId: "1",
    empleadoId: "5",
    fecha: "2026-12-05",
    horaInicio: "08:00",
    horaFin: "12:00",
    todoElDia: false,
    motivo: "Capacitación",
  };

  assert.equal(restriccionHorarioSchema.safeParse(restriccion).success, true);
  assert.equal(
    restriccionHorarioSchema.safeParse({ ...restriccion, horaFin: "08:00" }).success,
    false,
  );
  assert.equal(restriccionHorarioSchema.safeParse({ ...restriccion, motivo: "x" }).success, false);
});

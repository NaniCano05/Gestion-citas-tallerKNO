import assert from "node:assert/strict";
import test from "node:test";
import { generarHorasDisponibles } from "./availability.js";

function agendaBase(overrides = {}) {
  return {
    empleado: { servicios: [{ id: 7, activo: true }] },
    horarios: [{ horaInicio: "09:00", horaFin: "12:00", activo: true }],
    restricciones: [],
    citas: [],
    ...overrides,
  };
}

test("solo ofrece intervalos que caben completos dentro del horario y no se traslapan con citas", () => {
  const agenda = agendaBase({
    horarios: [{ horaInicio: "09:00", horaFin: "12:00", activo: true }],
    citas: [
      {
        horaInicio: "09:30",
        horaFin: "10:00",
        estadoCita: { nombre: "Confirmada", bloqueaDisponibilidad: true },
      },
    ],
  });

  assert.deepEqual(generarHorasDisponibles(agenda, 60, 7), [
    "10:00",
    "10:15",
    "10:30",
    "10:45",
    "11:00",
  ]);
});

test("los bloqueos globales e individuales impiden cualquier traslape parcial", () => {
  const agenda = agendaBase({
    restricciones: [
      { todoElDia: false, horaInicio: "10:30", horaFin: "10:45", activo: true },
      {
        todoElDia: false,
        horaInicio: "09:00",
        horaFin: "09:30",
        activo: false,
      },
    ],
  });

  assert.deepEqual(generarHorasDisponibles(agenda, 60, 7), [
    "09:00",
    "09:15",
    "09:30",
    "10:45",
    "11:00",
  ]);
});

test("las citas canceladas o finalizadas no bloquean la agenda", () => {
  const agenda = agendaBase({
    horarios: [{ horaInicio: "09:00", horaFin: "10:00", activo: true }],
    citas: [
      {
        horaInicio: "09:00",
        horaFin: "10:00",
        estadoCita: { nombre: "Cancelada", bloqueaDisponibilidad: false },
      },
      {
        horaInicio: "09:00",
        horaFin: "10:00",
        estadoCita: { nombre: "Finalizada", bloqueaDisponibilidad: false },
      },
    ],
  });

  assert.deepEqual(generarHorasDisponibles(agenda, 60, 7), ["09:00"]);
});

test("no ofrece horas en días inactivos ni servicios no asignados al empleado", () => {
  const agenda = agendaBase({
    horarios: [{ horaInicio: "09:00", horaFin: "12:00", activo: false }],
  });

  assert.deepEqual(generarHorasDisponibles(agenda, 60, 7), []);
  assert.deepEqual(generarHorasDisponibles(agendaBase(), 60, 8), []);
});

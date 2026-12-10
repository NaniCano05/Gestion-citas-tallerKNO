import assert from "node:assert/strict";
import test from "node:test";
import { puedeConsultarCita, puedeConsultarRegistro } from "./auth.js";

const cita = { clienteId: 12, empleadoId: 4 };

test("clientes y empleados solo pueden consultar citas asociadas a su cuenta", () => {
  assert.equal(puedeConsultarCita(cita, { id: 12, rol: "Cliente" }), true);
  assert.equal(puedeConsultarCita(cita, { id: 13, rol: "Cliente" }), false);
  assert.equal(puedeConsultarCita(cita, { empleado: { id: 4 }, rol: "Empleado" }), true);
  assert.equal(puedeConsultarCita(cita, { empleado: { id: 5 }, rol: "Empleado" }), false);
});

test("administración puede consultar cualquier cita y los roles desconocidos ninguna", () => {
  assert.equal(puedeConsultarCita(cita, { id: 1, rol: "Administrador" }), true);
  assert.equal(puedeConsultarCita(cita, { id: 12, rol: "Visita" }), false);
});

test("los registros inactivos solo se muestran a Administración", () => {
  assert.equal(puedeConsultarRegistro("servicio", { activo: true }, { rol: "Cliente" }), true);
  assert.equal(puedeConsultarRegistro("servicio", { activo: false }, { rol: "Cliente" }), false);
  assert.equal(
    puedeConsultarRegistro("restriccion", { activo: false }, { rol: "Empleado" }),
    false,
  );
  assert.equal(
    puedeConsultarRegistro("servicio", { activo: false }, { rol: "Administrador" }),
    true,
  );
});

test("el empleado solo consulta su propia ficha y restricciones quedan para Administración", () => {
  const empleado = { id: 4, activo: true };
  assert.equal(
    puedeConsultarRegistro("empleado", empleado, { rol: "Empleado", empleado: { id: 4 } }),
    true,
  );
  assert.equal(
    puedeConsultarRegistro("empleado", empleado, { rol: "Empleado", empleado: { id: 5 } }),
    false,
  );
  assert.equal(
    puedeConsultarRegistro("empleado", { ...empleado, activo: false }, {
      rol: "Empleado",
      empleado: { id: 4 },
    }),
    false,
  );
  assert.equal(
    puedeConsultarRegistro("empleado", empleado, { rol: "Administrador" }),
    true,
  );
  assert.equal(
    puedeConsultarRegistro("restriccion", { activo: true }, { rol: "Empleado" }),
    false,
  );
  assert.equal(
    puedeConsultarRegistro("restriccion", { activo: true }, { rol: "Administrador" }),
    true,
  );
});

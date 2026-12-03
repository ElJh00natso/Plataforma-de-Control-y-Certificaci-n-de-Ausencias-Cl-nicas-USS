import test from "node:test";
import assert from "node:assert/strict";
import { validarPlazoJustificacion } from "../src/lib/justifications/plazo.mjs";

const finMediodia = new Date("1970-01-01T12:00:00.000Z");
const validar = (dia, ahora) => validarPlazoJustificacion({ dia, horaTermino: finMediodia, ahora: new Date(ahora) });

test("no permite justificar una clase que aún no termina", () => {
  assert.equal(validar("lunes", "2026-11-09T14:59:59Z").motivo, "clase_no_terminada");
});

test("permite enviar desde el término de la clase", () => {
  const resultado = validar("lunes", "2026-11-09T15:00:00Z");
  assert.equal(resultado.valido, true);
  assert.equal(resultado.fechaClase, "2026-11-09");
});

test("acepta exactamente 48 horas y rechaza un milisegundo después", () => {
  assert.equal(validar("Lunes", "2026-11-11T15:00:00.000Z").valido, true);
  assert.equal(validar("Lunes", "2026-11-11T15:00:00.001Z").motivo, "plazo_vencido");
});

test("busca la clase de la semana anterior al cruzar un cambio de semana", () => {
  const resultado = validar("Domingo", "2026-11-16T15:00:00Z");
  assert.equal(resultado.valido, true);
  assert.equal(resultado.fechaClase, "2026-11-15");
});

test("acepta días con o sin tilde y rechaza datos incorrectos", () => {
  assert.equal(validar("MIÉRCOLES", "2026-11-25T15:00:00Z").valido, true);
  assert.equal(validar("miercoles", "2026-11-25T15:00:00Z").valido, true);
  assert.equal(validar("día incorrecto", "2026-11-25T15:00:00Z").motivo, "horario_invalido");
});

test("compara 48 horas reales incluso si cambia la hora local", () => {
  // El cambio de hora de Chile ocurre durante este intervalo de fin de semana.
  const resultado = validar("Sábado", "2026-09-07T16:00:00Z");
  assert.equal(resultado.fechaClase, "2026-09-05");
  assert.equal(resultado.valido, true);
  assert.equal(validar("Sábado", "2026-09-07T16:00:00.001Z").motivo, "plazo_vencido");
});

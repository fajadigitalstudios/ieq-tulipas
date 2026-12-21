/** Confere o "Próximo culto" (agenda manda; a grade só vale sem agenda). Rodar: npx tsx scripts/validar-proximo-culto.ts */
import assert from "node:assert/strict";
import { eventoDoCulto, proximoCulto } from "../src/lib/horarios";

const grade = [3, 5].map((dia) => ({ dia, hora: "19:30", nome: "Culto" }));
const culto = (inicio: string, titulo: string, grupo_id: string | null = null) => ({ tipo: "culto", titulo, inicio, grupo_id });
const agenda = [
  culto("2026-12-26T19:00:00-03:00", "Do grupo", "g1"),
  culto("2026-12-27T08:30:00-03:00", "Domingo manhã"),
  culto("2026-12-27T19:00:00-03:00", "Domingo noite"),
  culto("2026-12-31T22:00:00-03:00", "Virada"),
];
const em = (quando: string) => {
  const agora = new Date(`${quando}-03:00`);
  const p = proximoCulto(grade, agenda, agora);
  assert.equal(eventoDoCulto(agenda, p, agora)?.titulo, p?.nome);
  return [p?.quando, p?.hora, p?.nome];
};

assert.deepEqual(em("2026-12-21T20:00:00"), ["Domingo", "08:30", "Domingo manhã"]); // pula a quarta 23 e a sexta 25
assert.deepEqual(em("2026-12-26T23:30:00"), ["Amanhã", "08:30", "Domingo manhã"]);
assert.deepEqual(em("2026-12-27T09:00:00"), ["Acontecendo agora", "08:30", "Domingo manhã"]);
assert.deepEqual(em("2026-12-27T12:00:00"), ["Hoje", "19:00", "Domingo noite"]);
assert.deepEqual(em("2026-12-28T10:00:00"), ["Quinta", "22:00", "Virada"]);
assert.equal(proximoCulto(grade, [agenda[3]], new Date("2026-12-21T10:00:00-03:00"))?.quando, "Dia 31/12");
assert.equal(proximoCulto(grade, [], new Date("2026-12-21T10:00:00-03:00"))?.quando, "Quarta");
console.log("Próximo culto: ok");

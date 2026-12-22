// npx --no-install tsx scripts/validar-perguntas.ts
import assert from "node:assert/strict";
import { DO_NIVEL, sortearNivel, type Nivel } from "../src/components/jogos-adultos/banco-perguntas";

const todas = Object.values(DO_NIVEL).flat();
assert.equal(new Set(todas.map(([p]) => p)).size, todas.length, "pergunta repetida");
for (const [p, ops] of todas) assert.equal(new Set(ops).size, 4, `opção repetida: ${p}`);
for (const n of [1, 2, 3] as Nivel[]) assert.ok(DO_NIVEL[n].length >= 20);
assert.ok(DO_NIVEL[4].length >= 10);

for (const [nivel, porJogo] of [[1, 5], [2, 5], [3, 5], [4, 1]] as [Nivel, number][]) {
  const total = DO_NIVEL[nivel].length;
  let vistas: string[] = [];
  let anterior: string[] = [];
  for (let jogo = 0; jogo < 200; jogo++) {
    const s = sortearNivel(nivel, porJogo, vistas).map(([p]) => p);
    assert.equal(new Set(s).size, porJogo);
    if ((jogo + 1) * porJogo <= total) assert.ok(s.every((p) => !vistas.includes(p)), "repetiu antes de acabar as novas");
    assert.ok(s.every((p) => !anterior.includes(p)), "repetiu da partida anterior");
    vistas = [...vistas.filter((p) => !s.includes(p)), ...s];
    anterior = s;
  }
}
console.log("perguntas ok", Object.values(DO_NIVEL).map((l) => l.length).join(" / "));

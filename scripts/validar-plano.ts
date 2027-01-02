// npx --no-install tsx scripts/validar-plano.ts
import assert from "node:assert/strict";
import { dividirCapitulos } from "../src/lib/plano-dias";

assert.deepEqual(dividirCapitulos("Marcos", 1, 16, 16).at(-1), "Marcos 16");
assert.deepEqual(dividirCapitulos("Salmos", 1, 150, 30).slice(0, 2), ["Salmos 1-5", "Salmos 6-10"]);
assert.deepEqual(dividirCapitulos("Rute", 1, 4, 7), ["Rute 1", "Rute 2", "Rute 3", "Rute 4"]);
assert.deepEqual(dividirCapitulos("Rute", 3, 2, 7), []);
// Nenhum capítulo falta nem repete, seja qual for a divisão
for (let dias = 1; dias <= 60; dias++) {
  const lidos = dividirCapitulos("Gênesis", 1, 50, dias).flatMap((t) => {
    const [a, b] = t.replace("Gênesis ", "").split("-").map(Number);
    return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
  });
  assert.deepEqual(lidos, Array.from({ length: 50 }, (_, i) => i + 1));
}
console.log("divisão do plano ok");

// npx --no-install tsx scripts/validar-nome.ts
import assert from "node:assert/strict";
import { NOME_COMPLETO, nomeCompleto } from "../src/lib/nome";

for (const n of ["Maria Silva", "  José  da Silva ", "Ana D'Ávila", "Li Wu"]) {
  assert.ok(nomeCompleto(n), n);
  assert.match(n, new RegExp(`^(?:${NOME_COMPLETO})$`, "v"));
}
for (const n of [null, "", "Maria", "Maria S", "Maria da", "123 456", "maria@x.com"]) assert.ok(!nomeCompleto(n), String(n));
console.log("nome completo ok");

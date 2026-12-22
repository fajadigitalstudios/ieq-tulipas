import assert from "node:assert";
import { acordesDoTom, lerTom, noViolao, notasTeclado, notasViolao } from "../src/lib/acordes";

for (let tom = 0; tom < 12; tom++)
  for (const a of acordesDoTom(tom)) {
    const certas = [a.raiz, (a.raiz + (a.menor ? 3 : 4)) % 12, (a.raiz + 7) % 12].sort().join();
    const f = noViolao(a);
    const soam = notasViolao(f).filter((n) => n !== null);
    assert.equal([...new Set(soam.map((n) => n % 12))].sort().join(), certas, `violão ${a.nome}`);
    assert.equal(soam[0] % 12, a.raiz, `baixo ${a.nome}`);
    assert.equal(notasTeclado(a).map((n) => n % 12).sort().join(), certas, `teclado ${a.nome}`);
    f.trastes.forEach((t, i) => assert.equal(!!t, f.dedos[i] > 0, `dedo ${a.nome}`));
  }
assert.deepEqual([lerTom("G"), lerTom("F#m"), lerTom("Bb"), lerTom("Am"), lerTom(null)], [7, 9, 10, 0, 0]);
console.log("acordes ok");

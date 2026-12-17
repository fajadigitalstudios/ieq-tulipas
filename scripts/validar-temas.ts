import { SITUACOES_ESBOCO } from "../src/conteudo/temas-esboco";
import { lerTrecho } from "../src/lib/devocional";
(async () => {
  let n = 0, erros = 0;
  for (const s of SITUACOES_ESBOCO)
    for (const t of s.temas) {
      n++;
      for (const r of [t.base.split(";")[0], ...t.pontos.map((p) => p.ref), ...t.recomendados]) {
        const tr = await lerTrecho(r.trim());
        if (!tr) { erros++; console.log("ERRO", t.slug, r); }
      }
    }
  console.log(`${SITUACOES_ESBOCO.length} situações, ${n} temas, ${erros ? erros + " erros" : "SEM ERROS"}`);
})();

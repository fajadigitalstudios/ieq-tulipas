import { BIBLIOTECA, expandirReferencia } from "@/conteudo/biblioteca";
import { PLANOS } from "@/conteudo/devocionais";
import { LIVROS, totalCapitulos, lerCapitulo, livroPorSlug } from "@/lib/biblia";
import { existsSync } from "node:fs";

(async () => {
  const erros: string[] = [];
  let etapas = 0;
  const ids = new Set<string>();
  for (const p of BIBLIOTECA) {
    if (ids.has(p.id)) erros.push(`id repetido ${p.id}`);
    ids.add(p.id);
    if (!existsSync(`public${p.cover}`)) erros.push(`${p.id}: capa não existe`);
    if (p.days.length !== p.durationDays) erros.push(`${p.id}: ${p.days.length} dias != ${p.durationDays}`);
    p.days.forEach((d, i) => {
      if (d.day !== i + 1) erros.push(`${p.id}: dia ${d.day} fora de ordem`);
    });
    for (const d of p.days) {
      etapas++;
      for (const r of d.references) {
        const t = expandirReferencia(r);
        if (!t.length) erros.push(`${p.id} d${d.day}: não entendi "${r}"`);
        for (const x of t) {
          const l = livroPorSlug(x.slug)!;
          if (x.capitulo < 1 || x.capitulo > totalCapitulos(l)) erros.push(`${p.id} d${d.day}: capítulo inválido ${x.rotulo}`);
          else if (x.inicio) {
            const v = await lerCapitulo(l, x.capitulo);
            const max = v ? Math.max(...v.map(([n]) => n)) : 0;
            if (!v || x.fim! > max) erros.push(`${p.id} d${d.day}: versículo inválido ${x.rotulo} (máx ${max})`);
          }
        }
      }
    }
  }
  for (const id of ["biblia-em-365-dias", "biblia-em-100-dias"]) {
    const livros = new Set(BIBLIOTECA.find((p) => p.id === id)!.days.flatMap((d) => d.references.flatMap((r) => expandirReferencia(r).map((t) => t.slug))));
    const faltam = LIVROS.filter((l) => !livros.has(l.slug)).map((l) => l.nome);
    console.log(id, "livros:", livros.size, faltam.length ? "FALTAM " + faltam.join(", ") : "");
  }
  const tema = new Set(PLANOS.map((p) => p.slug));
  for (const p of BIBLIOTECA) if (tema.has(p.id)) console.log("(mesmo slug de plano por tema, separado pelo prefixo):", p.id);
  console.log(`${BIBLIOTECA.length} planos, ${etapas} etapas`, erros.length ? "\n" + erros.join("\n") : "SEM ERROS");
})();

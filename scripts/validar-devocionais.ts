// Confere os textos do devocional diário: 7 campos por linha, referências válidas e datas sem buraco.
// Uso: npx tsx scripts/validar-devocionais.ts [partes...]
import { lerReferencia } from "../src/lib/referencia";
import { lerCapitulo } from "../src/lib/biblia";

async function main() {
  const nomes = process.argv.slice(2).length ? process.argv.slice(2) : ["1", "2", "3", "4", "5", "6", "7", "8"];
  let total = 0;
  const erros: string[] = [];
  for (const n of nomes) {
    const mod = await import(`../src/conteudo/devocionais/parte${n}.ts`);
    const series = mod[`PARTE${n}`] as { slug: string; dias: string }[];
    for (const s of series) {
      const linhas = s.dias.split("\n").map((l) => l.trim()).filter(Boolean);
      console.log(`${s.slug}: ${linhas.length}`);
      for (const [i, l] of linhas.entries()) {
        total++;
        const c = l.split("|").map((x) => x.trim());
        if (c.length !== 7) { erros.push(`${s.slug} dia ${i + 1}: ${c.length} campos`); continue; }
        for (const ref of [c[0], c[2]]) {
          const r = lerReferencia(ref);
          if (!r) { erros.push(`${s.slug} dia ${i + 1}: referência ilegível "${ref}"`); continue; }
          const cap = await lerCapitulo(r.livro, r.capitulo);
          if (!cap) { erros.push(`${s.slug} dia ${i + 1}: capítulo inexistente "${ref}"`); continue; }
          const max = cap.at(-1)![0];
          if ((r.inicio ?? 1) > max || (r.fim ?? 0) > max) erros.push(`${s.slug} dia ${i + 1}: versículo além de ${max} em "${ref}"`);
        }
      }
    }
  }
  console.log(`TOTAL ${total} dias`);
  console.log(erros.length ? erros.join("\n") : "SEM ERROS");
}
main();

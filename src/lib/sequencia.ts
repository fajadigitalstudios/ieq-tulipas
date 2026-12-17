/** Contas da sequência de dias e da tulipa. Funciona no servidor e no navegador. */

const umDia = 86_400_000;
const paraMs = (d: string) => Date.parse(d + "T12:00:00Z");
export const somarDias = (d: string, n: number) => new Date(paraMs(d) + n * umDia).toISOString().slice(0, 10);

/** Dias seguidos com devocional concluído, contando até hoje (ou até ontem, se hoje ainda não fez). */
export function sequenciaAtual(dias: string[], hoje: string) {
  const feitos = new Set(dias);
  let dia = feitos.has(hoje) ? hoje : somarDias(hoje, -1);
  let n = 0;
  while (feitos.has(dia)) {
    n++;
    dia = somarDias(dia, -1);
  }
  return n;
}

/** Segunda a domingo da semana de hoje. */
export function semanaDe(hoje: string) {
  const dow = new Date(paraMs(hoje)).getUTCDay(); // 0 = domingo
  const segunda = somarDias(hoje, -((dow + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => somarDias(segunda, i));
}

/** A tulipa cresce 1 estágio por devocional; a cada 10, uma flor vai para o jardim. */
export function tulipa(totalConcluidos: number) {
  const jardim = Math.floor(totalConcluidos / 10);
  const resto = totalConcluidos % 10;
  return { jardim, estagio: resto === 0 && totalConcluidos > 0 ? 10 : resto };
}

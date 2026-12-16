import { chaveDia } from "@/lib/tempo";

/** Meses que o calendário da secretaria cobre: de dezembro de 2026 até dezembro de 2028. */
export const PRIMEIRO_MES = "2026-12";
export const ULTIMO_MES = "2028-12";

export const NOMES_MES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const DIAS_SEMANA_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const hojeChave = () => chaveDia(new Date());

/** "AAAA-MM" válido dentro do intervalo; senão, o mês de hoje (ou o primeiro mês). */
export function mesValido(v: unknown): string {
  const s = typeof v === "string" && /^\d{4}-\d{2}$/.test(v) ? v : hojeChave().slice(0, 7);
  if (s < PRIMEIRO_MES) return PRIMEIRO_MES;
  if (s > ULTIMO_MES) return ULTIMO_MES;
  return s;
}

export function somarMes(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export const nomeDoMes = (mes: string) => `${NOMES_MES[Number(mes.slice(5)) - 1]} de ${mes.slice(0, 4)}`;

/** Todos os meses do intervalo, para o seletor. */
export function todosOsMeses() {
  const lista: string[] = [];
  for (let m = PRIMEIRO_MES; m <= ULTIMO_MES; m = somarMes(m, 1)) lista.push(m);
  return lista;
}

/** Células da grade (semanas começando no domingo); null = espaço vazio. */
export function gradeDoMes(mes: string): (string | null)[] {
  const [a, m] = mes.split("-").map(Number);
  const primeiro = new Date(Date.UTC(a, m - 1, 1)).getUTCDay();
  const dias = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const celulas: (string | null)[] = Array(primeiro).fill(null);
  for (let d = 1; d <= dias; d++) celulas.push(`${mes}-${String(d).padStart(2, "0")}`);
  while (celulas.length % 7) celulas.push(null);
  return celulas;
}

/** Datas (AAAA-MM-DD) de uma repetição, a partir de um dia, até uma data limite. */
export function datasRepetidas(inicio: string, repetir: string, ate: string | null, max = 120): string[] {
  if (repetir === "nao" || !ate || ate <= inicio) return [inicio];
  const lista: string[] = [];
  const [a, m, d] = inicio.split("-").map(Number);
  for (let i = 0; lista.length < max; i++) {
    const dt =
      repetir === "mensal" ? new Date(Date.UTC(a, m - 1 + i, d)) : new Date(Date.UTC(a, m - 1, d + i * (repetir === "quinzenal" ? 14 : 7)));
    if (repetir === "mensal" && dt.getUTCDate() !== d) continue; // pula meses sem esse dia (ex.: 31)
    const k = dt.toISOString().slice(0, 10);
    if (k > ate) break;
    lista.push(k);
  }
  return lista;
}

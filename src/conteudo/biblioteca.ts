import dados from "./biblioteca-planos.json";
import { acharLivro } from "@/lib/referencia";

export type DiaBiblioteca = { day: number; title: string; references: string[] };
export type PlanoBiblioteca = {
  id: string;
  title: string;
  category: string;
  description: string;
  durationDays: number;
  cover: string;
  coverAlt: string;
  edition: string;
  days: DiaBiblioteca[];
};

export const BIBLIOTECA: PlanoBiblioteca[] = (dados as { plans: PlanoBiblioteca[] }).plans.map((p) => ({
  ...p,
  days: [...p.days].sort((a, b) => a.day - b.day),
}));

/** Categorias na ordem em que aparecem no arquivo. */
export const CATEGORIAS = [...new Set(BIBLIOTECA.map((p) => p.category))];

export const planoBiblioteca = (id: string) => BIBLIOTECA.find((p) => p.id === id);

/** Chave do progresso (mesma tabela dos planos por tema, com prefixo para não colidir). */
export const chaveProgresso = (id: string) => `b:${id}`;

const APELIDOS: Record<string, string> = { "Cânticos": "Cantares", "Cântico dos Cânticos": "Cantares" };

export type Trecho = { livro: string; slug: string; capitulo: number; inicio: number | null; fim: number | null; rotulo: string };

/** "Gênesis 1–2" vira dois capítulos; "Lucas 1:39–56" vira um trecho. */
export function expandirReferencia(ref: string): Trecho[] {
  const m = ref.trim().match(/^(.+?)\s+(\d+)(?:\s*[–-]\s*(\d+))?(?::(\d+)(?:\s*[–-]\s*(\d+))?)?$/);
  if (!m) return [];
  const livro = acharLivro(APELIDOS[m[1].trim()] ?? m[1]);
  if (!livro) return [];
  const cap = Number(m[2]);
  if (m[4]) {
    const inicio = Number(m[4]);
    const fim = m[5] ? Number(m[5]) : inicio;
    return [{ livro: livro.nome, slug: livro.slug, capitulo: cap, inicio, fim, rotulo: `${livro.nome} ${cap}:${inicio}${fim !== inicio ? `–${fim}` : ""}` }];
  }
  const ate = m[3] ? Number(m[3]) : cap;
  const lista: Trecho[] = [];
  for (let c = cap; c <= ate; c++) lista.push({ livro: livro.nome, slug: livro.slug, capitulo: c, inicio: null, fim: null, rotulo: `${livro.nome} ${c}` });
  return lista;
}

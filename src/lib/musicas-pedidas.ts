import { semAcento } from "@/lib/sem-acento";

export type Pedida = { id: string; titulo: string; artista: string | null };
export type Grupo = { titulo: string; artistas: string[]; ids: string[] };

/** Junta os pedidos da mesma música, sem ligar para acento, maiúscula ou pontuação. Mais pedidas primeiro. */
export function juntarPedidos(lista: Pedida[]): Grupo[] {
  const grupos = new Map<string, Grupo>();
  for (const m of lista) {
    const chave = semAcento(m.titulo).replace(/[^a-z0-9]+/g, " ").trim() || m.titulo;
    const g = grupos.get(chave) ?? { titulo: m.titulo, artistas: [], ids: [] };
    g.ids.push(m.id);
    if (m.artista && !g.artistas.some((a) => semAcento(a) === semAcento(m.artista!))) g.artistas.push(m.artista);
    grupos.set(chave, g);
  }
  return [...grupos.values()].sort((a, b) => b.ids.length - a.ids.length);
}

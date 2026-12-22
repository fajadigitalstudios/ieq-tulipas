import type { NomeIcone } from "@/components/icones-desenho";

/** Aparência de cada tipo de evento na agenda (ícone da marca + tom de um quadrante). */
export const TIPOS_EVENTO: Record<string, { rotulo: string; icone: NomeIcone; cor: string }> = {
  culto: { rotulo: "Culto", icone: "igreja", cor: "bg-amarelo-claro text-amarelo-escuro" },
  encontro: { rotulo: "Encontro", icone: "pessoas", cor: "bg-roxo-claro text-roxo" },
  acao_social: { rotulo: "Ação social", icone: "coracao", cor: "bg-vermelho-claro text-vermelho [--icone-corte:var(--vermelho-claro)]" },
  oficina: { rotulo: "Oficina", icone: "lapis", cor: "bg-azul-claro text-azul" },
  lancamento_curso: { rotulo: "Curso", icone: "capelo", cor: "bg-azul-claro text-azul" },
  estreia: { rotulo: "Estreia", icone: "play", cor: "bg-suave text-texto" },
  outro: { rotulo: "Evento", icone: "calendario", cor: "bg-suave text-texto" },
};

export const tipoEvento = (t: string) => TIPOS_EVENTO[t] ?? TIPOS_EVENTO.outro;

/** Link para salvar o evento no Google Agenda do celular. */
export function linkGoogleAgenda(e: { titulo: string; inicio: string; fim: string | null; local: string | null; endereco?: string | null; descricao?: string | null }, url: string) {
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ini = new Date(e.inicio);
  const fim = e.fim ? new Date(e.fim) : new Date(ini.getTime() + 90 * 60_000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: e.titulo, dates: `${z(ini)}/${z(fim)}`, details: url });
  const onde = [e.local, e.endereco].filter(Boolean).join(", ");
  if (onde) p.set("location", onde);
  return `https://calendar.google.com/calendar/render?${p}`;
}

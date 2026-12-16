/** Aparência de cada tipo de evento na agenda. */
export const TIPOS_EVENTO: Record<string, { rotulo: string; emoji: string; cor: string }> = {
  culto: { rotulo: "Culto", emoji: "🙏", cor: "bg-amber-100 text-amber-900" },
  encontro: { rotulo: "Encontro", emoji: "🤝", cor: "bg-violet-100 text-violet-900" },
  acao_social: { rotulo: "Ação social", emoji: "❤️", cor: "bg-rose-100 text-rose-900" },
  oficina: { rotulo: "Oficina", emoji: "🛠️", cor: "bg-sky-100 text-sky-900" },
  lancamento_curso: { rotulo: "Curso", emoji: "🎓", cor: "bg-emerald-100 text-emerald-900" },
  estreia: { rotulo: "Estreia", emoji: "🎬", cor: "bg-zinc-200 text-zinc-900" },
  outro: { rotulo: "Evento", emoji: "📌", cor: "bg-zinc-100 text-zinc-800" },
};

export const tipoEvento = (t: string) => TIPOS_EVENTO[t] ?? TIPOS_EVENTO.outro;

/** Link para salvar o evento no Google Agenda do celular. */
export function linkGoogleAgenda(e: { titulo: string; inicio: string; fim: string | null; local: string | null; descricao?: string | null }, url: string) {
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ini = new Date(e.inicio);
  const fim = e.fim ? new Date(e.fim) : new Date(ini.getTime() + 90 * 60_000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: e.titulo, dates: `${z(ini)}/${z(fim)}`, details: url });
  if (e.local) p.set("location", e.local);
  return `https://calendar.google.com/calendar/render?${p}`;
}

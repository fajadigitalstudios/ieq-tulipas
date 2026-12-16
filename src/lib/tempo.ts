import { igreja } from "@/config/igreja";

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: igreja.fuso, ...opts });

export const dataCurta = (iso: string) => fmt({ day: "2-digit", month: "short" }).format(new Date(iso));
export const dataLonga = (iso: string) =>
  fmt({ weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));
export const hora = (iso: string) => fmt({ hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
export const dataSimples = (d: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(d + "T12:00:00Z"),
  );

/** Momento de N horas atrás, em ISO (para filtros "a partir de agora"). */
export const horasAtras = (n: number) => new Date(Date.now() - n * 3600_000).toISOString();

export type EstadoEvento = "em_breve" | "ao_vivo" | "disponivel" | "encerrado";

/** Em breve / Ao vivo / Disponível, conforme o horário de Brasília. */
export function estadoEvento(e: { inicio: string; fim: string | null; gravacao_url?: string | null }, agora = new Date()): EstadoEvento {
  const inicio = new Date(e.inicio);
  const fim = e.fim ? new Date(e.fim) : new Date(inicio.getTime() + 90 * 60_000);
  if (agora < inicio) return "em_breve";
  if (agora <= fim) return "ao_vivo";
  return e.gravacao_url ? "disponivel" : "encerrado";
}

export const rotuloEstado: Record<EstadoEvento, string> = {
  em_breve: "Em breve",
  ao_vivo: "Ao vivo",
  disponivel: "Disponível",
  encerrado: "Encerrado",
};

export function duracao(seg: number | null | undefined) {
  if (!seg) return "";
  const m = Math.round(seg / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m} min`;
}

/** Partes da data para o "calendarinho" dos eventos: dia, mês e dia da semana (abreviados). */
export function partesData(iso: string) {
  const d = new Date(iso);
  return {
    dia: fmt({ day: "numeric" }).format(d),
    mes: fmt({ month: "short" }).format(d).replace(".", ""),
    semana: fmt({ weekday: "short" }).format(d).replace(".", ""),
  };
}

/** Data no fuso da igreja (AAAA-MM-DD), para agrupar e comparar dias. */
export const chaveDia = (iso: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: igreja.fuso }).format(new Date(iso));

/** "Hoje", "Amanhã" ou "sábado, 20 de dezembro". */
export function rotuloDia(iso: string, agora = new Date()) {
  const k = chaveDia(iso);
  if (k === chaveDia(agora)) return "Hoje";
  if (k === chaveDia(new Date(agora.getTime() + 86_400_000))) return "Amanhã";
  return dataLonga(iso);
}

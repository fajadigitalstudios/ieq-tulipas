import { type NextRequest } from "next/server";
import { agendaIcs, eventoDevocional } from "@/lib/ics";
import { horaValida } from "@/lib/lembretes";

/** Arquivo de agenda (.ics) com um lembrete diário do devocional no horário escolhido. */
export function GET(req: NextRequest) {
  return agendaIcs("Devocional do dia", [eventoDevocional(horaValida(req.nextUrl.searchParams.get("hora")) ?? "07:00", new URL("/devocional", req.url).toString())], "devocional-diario.ics");
}

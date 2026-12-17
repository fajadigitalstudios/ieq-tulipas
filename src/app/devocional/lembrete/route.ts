import { type NextRequest } from "next/server";

/** Arquivo de agenda (.ics) com um lembrete diário do devocional no horário escolhido. */
export function GET(req: NextRequest) {
  const hora = req.nextUrl.searchParams.get("hora") ?? "07:00";
  const [h, m] = /^([01]\d|2[0-3]):([0-5]\d)$/.test(hora) ? hora.split(":") : ["07", "00"];
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).replaceAll("-", "");
  const fimMin = String((Number(m) + 10) % 60).padStart(2, "0");
  const fimH = Number(m) + 10 >= 60 ? String((Number(h) + 1) % 24).padStart(2, "0") : h;
  const link = new URL("/devocional", req.url).toString();
  const carimbo = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IEQ Tulipas//Devocional//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:devocional-diario-${h}${m}@ieq-tulipas`,
    `DTSTAMP:${carimbo}`,
    `DTSTART;TZID=America/Sao_Paulo:${hoje}T${h}${m}00`,
    `DTEND;TZID=America/Sao_Paulo:${hoje}T${fimH}${fimMin}00`,
    "RRULE:FREQ=DAILY",
    "SUMMARY:Devocional do dia 🙏",
    `DESCRIPTION:Seu momento com Deus: frase\\, passagem\\, devocional e oração. ${link}`,
    `URL:${link}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Hora do seu devocional 🙏",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="devocional-diario.ics"' },
  });
}

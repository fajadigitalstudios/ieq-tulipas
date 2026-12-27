/** Arquivo de agenda (.ics), que o iPhone, o Google e os outros calendários leem. */
export const limpo = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
export const carimbo = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
/** Brasília é UTC-3 o ano todo desde 2019. */
export const horaBrasilia = (data: string, hora: string) => new Date(`${data}T${hora.slice(0, 5)}:00-03:00`);
/** `quando` é a duração do padrão: "-PT30M" (30 minutos antes), "PT0M" (na hora). */
export const alarme = (quando: string, texto: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${limpo(texto)}`, `TRIGGER:${quando}`, "END:VALARM"];

/** Quebra a linha em 75 bytes, como o padrão pede, sem partir letra acentuada. */
function dobrar(linha: string) {
  const partes: string[] = [];
  let atual = "";
  let n = 0;
  for (const c of linha) {
    const b = new TextEncoder().encode(c).length;
    if (n + b > 73) {
      partes.push(atual);
      atual = "";
      n = 0;
    }
    atual += c;
    n += b;
  }
  return [...partes, atual].join("\r\n ");
}

export function agendaIcs(nome: string, eventos: string[][], arquivo?: string) {
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IEQ Tulipas//Lembretes//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${limpo(nome)}`, "X-WR-TIMEZONE:America/Sao_Paulo", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H", ...eventos.flatMap((e) => ["BEGIN:VEVENT", ...e, "END:VEVENT"]), "END:VCALENDAR"];
  return new Response(linhas.map(dobrar).join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "private, no-store", ...(arquivo && { "Content-Disposition": `attachment; filename="${arquivo}"` }) },
  });
}

/** Compromisso diário do devocional, com alarme na hora. */
export function eventoDevocional(hora: string, link: string, agora = new Date()) {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
  return [
    "UID:devocional-diario@ieq-tulipas",
    `DTSTAMP:${carimbo(agora)}`,
    `DTSTART:${carimbo(horaBrasilia(hoje, hora))}`,
    "DURATION:PT10M",
    "RRULE:FREQ=DAILY",
    "TRANSP:TRANSPARENT",
    "SUMMARY:Devocional do dia",
    `DESCRIPTION:${limpo(`Seu momento com Deus: frase, passagem, devocional e oração.\n${link}`)}`,
    `URL:${link}`,
    ...alarme("PT0M", "Hora do seu devocional"),
  ];
}

/** Escala de um grupo: quem serve em cada função num dia. */

export type Linha = { funcao: string; nome: string; user_id: string | null };
export type DadosEscala = { titulo: string; data: string; hora: string | null; observacao: string | null; grupo: string; linhas: Linha[] };

const MISSIONARIO = ["Louvor", "Pregação", "Oração", "Dinâmica"];
/** Ponto de partida de cada ministério. O líder renomeia, e a próxima escala começa com os nomes dele. */
const FUNCOES: Record<string, string[]> = {
  louvor: ["Primeira voz", "Segunda voz", "Terceira voz", "Teclado", "Bateria", "Violão", "Guitarra", "Baixo", "Percussão"],
  sonoplastia: ["Data show", "Mesa de som"],
  midia: ["Foto", "Auxílio", "Designer"],
  cantina: ["Caixa", "Cozinha"],
  recepcao: ["Recepção", "Decoração"],
  diaconato: ["Diácono ou diaconisa", "Diácono ou diaconisa", "Diácono ou diaconisa", "Diácono ou diaconisa"],
};
export const funcoesPadrao = (slug: string, tipo: string) => FUNCOES[slug] ?? (tipo === "grupo_missionario" ? MISSIONARIO : ["Responsável", "Auxílio"]);

export const LIMITE_LINHAS = 60;
/** Completa a tabela com linhas em branco para preencher. */
export function completarLinhas(linhas: Linha[], minimo = 12): Linha[] {
  const falta = Math.min(LIMITE_LINHAS, Math.max(minimo, linhas.length + 2)) - linhas.length;
  return [...linhas, ...Array.from({ length: Math.max(0, falta) }, () => ({ funcao: "", nome: "", user_id: null }))];
}

/** "domingo, 27 de dezembro" + "19h00" */
export function quandoEscala(data: string, hora: string | null) {
  const dia = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${data}T12:00:00Z`));
  return hora ? `${dia}, ${hora.slice(0, 5).replace(":", "h")}` : dia;
}

/** Junta quem está na mesma função e pula quem ainda não tem nome. */
export function juntarFuncoes(linhas: Linha[]): [funcao: string, nomes: string[]][] {
  const mapa = new Map<string, [string, string[]]>();
  for (const l of linhas) {
    const nome = l.nome.trim();
    if (!nome) continue;
    const funcao = l.funcao.trim();
    const chave = funcao.toLocaleLowerCase("pt-BR");
    const item = mapa.get(chave) ?? [funcao, []];
    item[1].push(nome);
    mapa.set(chave, item);
  }
  return [...mapa.values()];
}

export function textoEscala(e: DadosEscala) {
  const quando = quandoEscala(e.data, e.hora);
  return [
    `*Escala: ${e.grupo}*`,
    e.titulo,
    quando.charAt(0).toLocaleUpperCase("pt-BR") + quando.slice(1),
    "",
    ...juntarFuncoes(e.linhas).map(([f, nomes]) => (f ? `*${f}:* ${nomes.join(", ")}` : nomes.join(", "))),
    ...(e.observacao ? ["", e.observacao] : []),
  ].join("\n");
}

const limpo = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** Compromisso para a agenda do celular, que avisa um dia antes e no dia (sem hora marcada: às 9h e às 8h). */
export function icsEscala(e: { id: string; titulo: string; data: string; hora: string | null; grupo: string; funcoes: string[]; observacao: string | null }, link: string, agora = new Date()) {
  const d = e.data.replaceAll("-", "");
  const h = e.hora?.slice(0, 5).replace(":", "");
  const dia = new Date(`${e.data}T12:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() + 1);
  const seguinte = dia.toISOString().slice(0, 10).replaceAll("-", "");
  const alarme = (quando: string, texto: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${limpo(texto)}`, `TRIGGER:${quando}`, "END:VALARM"];
  const funcoes = e.funcoes.filter(Boolean).join(", ");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IEQ Tulipas//Escala//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:escala-${e.id}@ieq-tulipas`,
    `DTSTAMP:${agora.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`,
    // Brasília é UTC-3 o ano todo desde 2019
    ...(h ? [`DTSTART:${new Date(`${e.data}T${e.hora!.slice(0, 5)}:00-03:00`).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`, "DURATION:PT2H"] : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${seguinte}`]),
    `SUMMARY:${limpo(`Escala: ${funcoes || e.grupo}`)}`,
    `DESCRIPTION:${limpo([e.titulo, e.grupo, e.observacao].filter(Boolean).join("\n") + `\n${link}`)}`,
    `URL:${link}`,
    ...alarme(h ? "-P1D" : "-PT15H", `Amanhã você está na escala: ${funcoes || e.grupo}`),
    ...alarme(h ? "-PT3H" : "PT8H", `Hoje você está na escala: ${funcoes || e.grupo}`),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

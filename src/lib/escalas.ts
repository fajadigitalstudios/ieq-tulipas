import { alarme, carimbo, horaBrasilia, limpo } from "@/lib/ics";

/** Escala de um grupo: quem serve em cada função num dia. */

export type Linha = { funcao: string; nome: string; user_id: string | null };
/** O que a equipe precisa ver antes: música (com tom), link ou arquivo guardado na pasta fechada do grupo. */
export type Material = { tipo: "musica" | "link" | "arquivo"; titulo: string; detalhe?: string; url?: string; arquivo?: string };
export type DadosEscala = { titulo: string; data: string; hora: string | null; observacao: string | null; grupo: string; linhas: Linha[]; materiais: Material[] };

const MISSIONARIO = ["Louvor", "Pregação", "Oração", "Dinâmica"];
/** Ponto de partida de cada ministério. O líder renomeia, e a próxima escala começa com os nomes dele. */
const FUNCOES: Record<string, string[]> = {
  louvor: ["Voz", "Voz", "Voz", "Teclado", "Bateria", "Violão", "Guitarra", "Baixo", "Percussão"],
  sonoplastia: ["Data show", "Mesa de som"],
  midia: ["Foto", "Auxílio", "Designer"],
  cantina: ["Caixa", "Cozinha"],
  recepcao: ["Recepção", "Decoração"],
  diaconato: ["Diácono ou diaconisa", "Diácono ou diaconisa", "Diácono ou diaconisa", "Diácono ou diaconisa"],
};
export const funcoesPadrao = (slug: string, tipo: string) => FUNCOES[slug] ?? (tipo === "grupo_missionario" ? MISSIONARIO : ["Responsável", "Auxílio"]);

export const LIMITE_LINHAS = 60;
export const LIMITE_MATERIAIS = 30;
type EscalaDoMes = { id: string; titulo: string; data: string; hora: string | null };
type ItemDoMes<E> = { chave: string; titulo: string; data: string; hora: string | null; escala: E | null };

/** O mês em lista: cada culto com a sua escala, mais as escalas de dias fora da agenda. */
export function cultosComEscala<E extends EscalaDoMes>(cultos: { id: string; titulo: string; data: string; hora: string }[], escalas: E[]): ItemDoMes<E>[] {
  const livres = [...escalas];
  // Primeiro casa pelo horário; o nome só vale para quem sobrou (culto que mudou de hora)
  const pegar = (igual: (e: E) => boolean) => {
    const i = livres.findIndex(igual);
    return i < 0 ? null : livres.splice(i, 1)[0];
  };
  const achadas = cultos.map((k) => pegar((e) => e.data === k.data && e.hora?.slice(0, 5) === k.hora));
  const itens = cultos.map((k, i) => ({ chave: k.id, titulo: k.titulo, data: k.data, hora: k.hora, escala: achadas[i] ?? pegar((e) => e.data === k.data && e.titulo === k.titulo) }));
  return [...itens, ...livres.map((e) => ({ chave: e.id, titulo: e.titulo, data: e.data, hora: e.hora, escala: e }))].sort((a, b) => `${a.data}${a.hora ?? ""}`.localeCompare(`${b.data}${b.hora ?? ""}`));
}

/** Funções que ainda estão sem ninguém. */
export const faltando = (itens: { nome: string }[]) => itens.filter((i) => !i.nome.trim()).length;

/** Quem disse que não pode e quantas pessoas com conta ainda não responderam, sem repetir quem está em duas funções. */
export function respostasDaEscala(itens: Linha[], respostas: { user_id: string; vai: boolean }[]) {
  const vai = new Map(respostas.map((r) => [r.user_id, r.vai]));
  const pessoas = [...new Map(itens.flatMap((i) => (i.user_id ? [[i.user_id, i.nome] as const] : [])))];
  return { naoPodem: pessoas.filter(([id]) => vai.get(id) === false).map(([, nome]) => nome), semResposta: pessoas.filter(([id]) => !vai.has(id)).length };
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

/** Mensagem pronta para o WhatsApp, com tudo o que a pessoa precisa. */
export function textoEscala(e: DadosEscala, link?: string) {
  const nome = (m: Material) => (m.detalhe ? `${m.titulo} (${m.detalhe})` : m.titulo);
  const musicas = e.materiais.filter((m) => m.tipo === "musica");
  const outros = e.materiais.filter((m) => m.tipo !== "musica");
  const quando = quandoEscala(e.data, e.hora);
  return [
    `*Escala: ${e.grupo}*`,
    e.titulo,
    quando.charAt(0).toLocaleUpperCase("pt-BR") + quando.slice(1),
    "",
    ...juntarFuncoes(e.linhas).map(([f, nomes]) => (f ? `*${f}:* ${nomes.join(", ")}` : nomes.join(", "))),
    ...(musicas.length ? ["", "*Músicas*", ...musicas.map((m, i) => `${i + 1}. ${nome(m)}${m.url ? `\n${m.url}` : ""}`)] : []),
    ...(outros.length ? ["", "*Para ver antes*", ...outros.map((m) => (m.url ? `${nome(m)}\n${m.url}` : `${nome(m)}: arquivo no site`))] : []),
    ...(e.observacao ? ["", "*Orientações*", e.observacao] : []),
    ...(link ? ["", `Veja a escala e responda se você vai: ${link}`] : []),
  ].join("\n");
}

/** Compromisso para a agenda do celular, que avisa um dia antes e no dia: 3 horas antes, sem tocar antes das 7h (sem hora marcada: às 9h e às 8h). */
export function eventoEscala(e: { id: string; titulo: string; data: string; hora: string | null; grupo: string; funcoes: string[]; observacao: string | null }, link: string, agora = new Date()) {
  const dia = new Date(`${e.data}T12:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() + 1);
  const funcoes = e.funcoes.filter(Boolean).join(", ");
  const [h, m] = (e.hora ?? "0:0").split(":").map(Number);
  return [
    `UID:escala-${e.id}@ieq-tulipas`,
    `DTSTAMP:${carimbo(agora)}`,
    ...(e.hora ? [`DTSTART:${carimbo(horaBrasilia(e.data, e.hora))}`, "DURATION:PT2H"] : [`DTSTART;VALUE=DATE:${e.data.replaceAll("-", "")}`, `DTEND;VALUE=DATE:${dia.toISOString().slice(0, 10).replaceAll("-", "")}`]),
    `SUMMARY:${limpo(`Escala: ${funcoes || e.grupo}`)}`,
    `DESCRIPTION:${limpo([e.titulo, e.grupo, e.observacao].filter(Boolean).join("\n") + `\n${link}`)}`,
    `URL:${link}`,
    ...alarme(e.hora ? "-P1D" : "-PT15H", `Amanhã você está na escala: ${funcoes || e.grupo}`),
    ...alarme(e.hora ? `-PT${Math.min(180, Math.max(60, h * 60 + m - 420))}M` : "PT8H", `Hoje você está na escala: ${funcoes || e.grupo}`),
  ];
}

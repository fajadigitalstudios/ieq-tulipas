import { TEMAS, type SerieBruta, type Tema } from "./tipos";
import { PARTE1 } from "./parte1";
import { PARTE2 } from "./parte2";
import { PARTE3 } from "./parte3";
import { PARTE4 } from "./parte4";
import { PARTE5 } from "./parte5";
import { PARTE6 } from "./parte6";
import { PARTE7 } from "./parte7";
import { PARTE8 } from "./parte8";

export { TEMAS, type Tema };

/** Primeiro dia do calendário automático (antes disso valem só os devocionais do painel). */
export const INICIO = "2026-12-17";

export type DiaPlano = {
  /** Número do dia dentro do plano (1, 2, 3...) */
  n: number;
  passagem: string;
  titulo: string;
  /** Referência do versículo do dia (o texto vem da Bíblia). */
  chave: string;
  pensamento: string;
  reflexao: string;
  pergunta: string;
  pedido: string;
};

export type Plano = Omit<SerieBruta, "dias"> & { dias: DiaPlano[]; inicio: string; fim: string; arte: number };

const SERIES: SerieBruta[] = [...PARTE1, ...PARTE2, ...PARTE3, ...PARTE4, ...PARTE5, ...PARTE6, ...PARTE7, ...PARTE8];

/** Soma dias a uma data "AAAA-MM-DD" (em UTC, sem fuso). */
export function somarData(data: string, dias: number) {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function lerDias(texto: string, slug: string): DiaPlano[] {
  return texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((linha, i) => {
      const c = linha.split("|").map((s) => s.trim());
      if (c.length !== 7) throw new Error(`Plano ${slug}, dia ${i + 1}: esperava 7 campos, veio ${c.length}`);
      const [passagem, titulo, chave, pensamento, reflexao, pergunta, pedido] = c;
      return { n: i + 1, passagem, titulo, chave, pensamento, reflexao, pergunta, pedido };
    });
}

/** Todos os planos, em ordem de calendário, com a data de início de cada um. */
export const PLANOS: Plano[] = (() => {
  let data = INICIO;
  return SERIES.map((s, i) => {
    const dias = lerDias(s.dias, s.slug);
    const inicio = data;
    data = somarData(data, dias.length);
    return { ...s, dias, inicio, fim: somarData(inicio, dias.length - 1), arte: i };
  });
})();

/** Último dia coberto pelo calendário. */
export const FIM = PLANOS.at(-1)!.fim;

export const planoPorSlug = (slug: string) => PLANOS.find((p) => p.slug === slug);

/** Diferença em dias entre duas datas "AAAA-MM-DD". */
function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
}

/** Plano e dia do calendário para uma data (ou null fora do período). */
export function diaDoCalendario(data: string): { plano: Plano; dia: DiaPlano } | null {
  if (data < INICIO || data > FIM) return null;
  const plano = PLANOS.find((p) => data >= p.inicio && data <= p.fim);
  if (!plano) return null;
  return { plano, dia: plano.dias[diasEntre(plano.inicio, data)] };
}

/** Intercessão que muda conforme o dia da semana (0 = domingo). */
const INTERCESSAO = [
  "Abençoa a IEQ Tulipas neste domingo: os pastores, os líderes, os músicos, as crianças e cada pessoa que vai ouvir a Tua Palavra.",
  "Cuida da minha família nesta semana que começa. Guarda quem sai para trabalhar e quem fica em casa.",
  "Lembro dos doentes que conheço. Toca nos corpos e nas emoções, e dá sabedoria aos médicos.",
  "Abençoa Jundiaí, as nossas autoridades, as escolas e os bairros. Que a paz chegue em cada rua.",
  "Alcança quem ainda não Te conhece: os meus vizinhos, colegas e parentes. Abre os olhos deles para Jesus.",
  "Sustenta os pastores e missionários. Renova as forças de quem serve e protege as suas famílias.",
  "Guarda os jovens e as crianças da nossa igreja. Que eles cresçam firmes na fé.",
];

/** Diz o dia da semana de uma data "AAAA-MM-DD". */
const diaSemana = (data: string) => new Date(`${data}T12:00:00Z`).getUTCDay();

/** Oração completa do dia, em partes: adoração, gratidão, pedido do dia, intercessão e entrega. */
export function oracaoDoDia(plano: Plano, dia: DiaPlano, data: string) {
  return [
    `**Adoração.** ${plano.adoracao}`,
    `**Gratidão.** ${plano.gratidao}`,
    `**Hoje eu peço.** ${dia.pedido}`,
    `**Intercedo.** ${INTERCESSAO[diaSemana(data)]}`,
    `**Entrego.** ${plano.entrega} Em nome de Jesus, amém.`,
  ].join("\n\n");
}

/** Texto do devocional (reflexão + pergunta para pensar). */
export const textoDoDia = (dia: DiaPlano) => `${dia.reflexao}\n\n> **Para pensar:** ${dia.pergunta}`;

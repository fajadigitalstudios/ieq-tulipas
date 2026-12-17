/** Campanhas nacionais da Quadrangular e temas anuais. Datas ajustáveis no painel (Configurações). */

export type Campanha = {
  id: string;
  titulo: string;
  /** Plano da biblioteca que vira a leitura do dia durante a campanha. */
  plano: string;
  inicio: string | null;
  fim: string | null;
  material: string;
  edicao: string;
};

export type TemaAnual = { titulo: string; versiculo: string; link: string };

export const CAMPANHAS_PADRAO: Campanha[] = [
  { id: "jejum-vitoria-2027", titulo: "Jejum da Vitória", plano: "jejum-da-vitoria", inicio: "2027-04-05", fim: "2027-04-25", material: "https://www.quadrangular.com.br/JejumVitoria", edicao: "2027" },
  { id: "40-dias-milagres-2027", titulo: "40 Dias de Milagres", plano: "40-dias-de-fe", inicio: "2027-08-03", fim: "2027-09-12", material: "https://www.quadrangular.com.br/Campanha40Dias", edicao: "2027" },
  { id: "jejum-vitoria-2028", titulo: "Jejum da Vitória", plano: "jejum-da-vitoria", inicio: null, fim: null, material: "https://www.quadrangular.com.br/JejumVitoria", edicao: "2028" },
  { id: "40-dias-milagres-2028", titulo: "40 Dias de Milagres", plano: "40-dias-de-fe", inicio: null, fim: null, material: "https://www.quadrangular.com.br/Campanha40Dias", edicao: "2028" },
];

export const TEMAS_ANUAIS_PADRAO: Record<string, TemaAnual> = {
  "2026": { titulo: "Avante e Sem Parar: tempo de romper limites", versiculo: "Hebreus 10:39", link: "https://www.avantesemparar2026.com.br/Tema/" },
  "2027": { titulo: "Ano do Crescimento", versiculo: "Salmos 126:5", link: "https://www.quadrangular.com.br/anodocrescimento2027" },
  "2028": { titulo: "", versiculo: "", link: "" },
};

const diasEntre = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** Campanha ativa numa data: dia da campanha e dia do plano (o último dia além do plano é o encerramento). */
export function campanhaDaData(data: string, lista: Campanha[], totalDoPlano: (plano: string) => number) {
  for (const c of lista) {
    if (!c.inicio || !c.fim || data < c.inicio || data > c.fim) continue;
    const dia = diasEntre(c.inicio, data) + 1;
    const total = diasEntre(c.inicio, c.fim) + 1;
    const diasPlano = totalDoPlano(c.plano);
    return { campanha: c, dia, total, diaPlano: dia <= diasPlano ? dia : null };
  }
  return null;
}

/** Acha dia e hora num texto em português (legenda do post ou texto lido da arte). Sem acesso a rede: serve no servidor e no navegador. */
const MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
const CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const limpo = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const meioDia = (d: string) => new Date(`${d}T12:00:00Z`);
export const somarDias = (d: string, n: number) => new Date(meioDia(d).getTime() + n * 86400_000).toISOString().slice(0, 10);
export const diaDaSemana = (d: string) => meioDia(d).getUTCDay();
/** "Dom 27/12" */
export const diaCurto = (d: string) => `${CURTOS[diaDaSemana(d)]} ${d.slice(8)}/${d.slice(5, 7)}`;

function montar(ano: number, mes: number, dia: number) {
  const d = new Date(Date.UTC(ano, mes - 1, dia, 12));
  return mes >= 1 && mes <= 12 && dia >= 1 && d.getUTCMonth() === mes - 1 ? d.toISOString().slice(0, 10) : null;
}

export type Quando = { data: string | null; semana: number | null; horas: string[] };

/** `base` é o dia em que o post foi publicado ("2026-12-13"): dele saem o ano, o "hoje" e o "amanhã". */
export function acharQuando(texto: string, base: string): Quando {
  const t = limpo(texto);

  const horas = new Set<string>();
  for (const m of t.matchAll(/(^|[^\d:/.])([01]?\d|2[0-3]) ?h(?:rs?|s|oras?)? ?([0-5]\d)?(?![\da-z])/g)) if (Number(m[2]) >= 6) horas.add(`${m[2].padStart(2, "0")}:${m[3] ?? "00"}`);
  // "19:30" sim; "Corintios 11:24" (versículo) não
  for (const m of t.matchAll(/(^|[^\d:/.])([01]?\d|2[0-3]):([0-5][05])(?![\d:-])/g)) {
    const antes = t.slice(0, m.index + m[1].length).match(/([a-z]{2,})\.? *$/)?.[1];
    if (Number(m[2]) >= 6 && (!antes || /^(as|das|ate|ou|horario|hora|inicio|culto|presencial|online|manha|noite|tarde|feira)$/.test(antes) || DIAS.includes(antes))) horas.add(`${m[2].padStart(2, "0")}:${m[3]}`);
  }

  const ano = Number(base.slice(0, 4));
  // Sem o ano escrito: o do post; se cair bem antes do post, é do ano seguinte
  const comAno = (dia: number, mes: number, a?: string) => {
    if (a) return montar(a.length === 2 ? 2000 + Number(a) : Number(a), mes, dia);
    const d = montar(ano, mes, dia);
    return d && d < somarDias(base, -45) ? montar(ano + 1, mes, dia) : d;
  };
  let data: string | null = null;
  const extenso = t.match(new RegExp(`\\b(\\d{1,2})[º°o]? *(?:de)? *(${MESES.join("|")})\\b(?: *(?:de)? *(20\\d\\d))?`));
  if (extenso) data = comAno(Number(extenso[1]), MESES.indexOf(extenso[2]) + 1, extenso[3]);
  if (!data) {
    const barra = t.match(/(?:^|[^\d/])(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?(?![\d/])/);
    if (barra) data = comAno(Number(barra[1]), Number(barra[2]), barra[3]);
  }
  if (!data) {
    const dia = t.match(/\bdia (\d{1,2})\b(?! *(?:de|dias|horas))/);
    if (dia) {
      const n = Number(dia[1]);
      const neste = montar(ano, Number(base.slice(5, 7)), n);
      const seguinte = Number(base.slice(5, 7)) === 12 ? montar(ano + 1, 1, n) : montar(ano, Number(base.slice(5, 7)) + 1, n);
      data = neste && neste >= base ? neste : seguinte;
    }
  }
  if (!data && /\bamanha\b/.test(t)) data = somarDias(base, 1);
  if (!data && /\bhoje\b/.test(t)) data = base;

  const achados = [...new Set([...t.matchAll(/\b(domingo|segunda|terca|quarta|quinta|sexta|sabado)\b/g)].map((m) => DIAS.indexOf(m[1])))];
  // Arte com calendário mostra três dias seguidos: vale o do meio
  const meio = achados.length === 3 ? achados.find((d) => achados.includes((d + 6) % 7) && achados.includes((d + 1) % 7)) : undefined;
  return { data, semana: data ? null : (meio ?? (achados.length === 1 ? achados[0] : null)), horas: [...horas].sort().slice(0, 4) };
}

/** Próximas datas de um dia da semana, a partir de um dia. */
export function proximos(semana: number, desde: string, quantos = 3) {
  const primeiro = somarDias(desde, (semana - diaDaSemana(desde) + 7) % 7);
  return Array.from({ length: quantos }, (_, i) => somarDias(primeiro, i * 7));
}

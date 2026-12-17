import { LIVROS, type Livro } from "@/lib/biblia";

const ABREV: Record<string, string> = {
  gn: "GEN", ex: "EXO", lv: "LEV", nm: "NUM", dt: "DEU", js: "JOS", jz: "JDG", rt: "RUT", "1sm": "1SA", "2sm": "2SA",
  "1rs": "1KI", "2rs": "2KI", "1cr": "1CH", "2cr": "2CH", ed: "EZR", ne: "NEH", et: "EST", sl: "PSA", pv: "PRO",
  ec: "ECC", ct: "SOL", is: "ISA", jr: "JER", lm: "LAM", ez: "EZE", dn: "DAN", os: "HOS", jl: "JOE", am: "AMO",
  ob: "OBA", jn: "JON", mq: "MIC", na: "NAH", hc: "HAB", sf: "ZEP", ag: "HAG", zc: "ZEC", ml: "MAL", mt: "MAT",
  mc: "MAR", lc: "LUK", jo: "JOH", at: "ACT", rm: "ROM", "1co": "1CO", "2co": "2CO", gl: "GAL", ef: "EPH", fp: "PHI",
  cl: "COL", "1ts": "1TH", "2ts": "2TH", "1tm": "1TI", "2tm": "2TI", tt: "TIT", fm: "PHM", hb: "HEB", tg: "JAM",
  "1pe": "1PE", "2pe": "2PE", "1jo": "1JO", "2jo": "2JO", "3jo": "3JO", jd: "JUD", ap: "REV",
};

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Acha o livro pelo nome digitado: "João", "jo", "1 Coríntios", "1co", "salm". */
export function acharLivro(nome: string): Livro | null {
  const bruto = nome.toLowerCase().replace(/[\s.-]+/g, "");
  if (!bruto) return null;
  const exato = LIVROS.find((l) => l.nome.toLowerCase().replace(/\s+/g, "") === bruto);
  if (exato) return exato;
  const chave = semAcento(bruto);
  const abrev = ABREV[chave];
  if (abrev) return LIVROS.find((l) => l.codigo === abrev) ?? null;
  const norm = (l: Livro) => semAcento(l.nome.toLowerCase().replace(/\s+/g, ""));
  return LIVROS.find((l) => norm(l) === chave) ?? (chave.length >= 3 ? LIVROS.find((l) => norm(l).startsWith(chave)) : null) ?? null;
}

/** Lê "João 3:16-18", "Sl 23", "1 Co 13.4-7": livro, capítulo e versículos (se houver). */
export function lerReferencia(ref: string) {
  const m = ref.trim().match(/^([1-3]?\s*[^\d:]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?/);
  const livro = m ? acharLivro(m[1]) : null;
  if (!m || !livro) return null;
  const inicio = m[3] ? Number(m[3]) : null;
  const fim = m[4] ? Number(m[4]) : inicio;
  return { livro, capitulo: Number(m[2]), inicio, fim: fim && inicio && fim < inicio ? inicio : fim };
}

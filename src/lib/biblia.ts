import indiceBlivre from "@/data/biblia/blivre/indice.json";

export type Livro = { codigo: string; usfm: string; slug: string; nome: string; testamento: "AT" | "NT" };

/** Os 66 livros, na ordem, com o código do arquivo de texto e o endereço amigável. */
const DADOS: [string, string, string][] = [
  ["GEN", "genesis", "Gênesis"], ["EXO", "exodo", "Êxodo"], ["LEV", "levitico", "Levítico"], ["NUM", "numeros", "Números"],
  ["DEU", "deuteronomio", "Deuteronômio"], ["JOS", "josue", "Josué"], ["JDG", "juizes", "Juízes"], ["RUT", "rute", "Rute"],
  ["1SA", "1-samuel", "1 Samuel"], ["2SA", "2-samuel", "2 Samuel"], ["1KI", "1-reis", "1 Reis"], ["2KI", "2-reis", "2 Reis"],
  ["1CH", "1-cronicas", "1 Crônicas"], ["2CH", "2-cronicas", "2 Crônicas"], ["EZR", "esdras", "Esdras"], ["NEH", "neemias", "Neemias"],
  ["EST", "ester", "Ester"], ["JOB", "jo", "Jó"], ["PSA", "salmos", "Salmos"], ["PRO", "proverbios", "Provérbios"],
  ["ECC", "eclesiastes", "Eclesiastes"], ["SOL", "cantares", "Cantares"], ["ISA", "isaias", "Isaías"], ["JER", "jeremias", "Jeremias"],
  ["LAM", "lamentacoes", "Lamentações"], ["EZE", "ezequiel", "Ezequiel"], ["DAN", "daniel", "Daniel"], ["HOS", "oseias", "Oseias"],
  ["JOE", "joel", "Joel"], ["AMO", "amos", "Amós"], ["OBA", "obadias", "Obadias"], ["JON", "jonas", "Jonas"],
  ["MIC", "miqueias", "Miqueias"], ["NAH", "naum", "Naum"], ["HAB", "habacuque", "Habacuque"], ["ZEP", "sofonias", "Sofonias"],
  ["HAG", "ageu", "Ageu"], ["ZEC", "zacarias", "Zacarias"], ["MAL", "malaquias", "Malaquias"],
  ["MAT", "mateus", "Mateus"], ["MAR", "marcos", "Marcos"], ["LUK", "lucas", "Lucas"], ["JOH", "joao", "João"],
  ["ACT", "atos", "Atos"], ["ROM", "romanos", "Romanos"], ["1CO", "1-corintios", "1 Coríntios"], ["2CO", "2-corintios", "2 Coríntios"],
  ["GAL", "galatas", "Gálatas"], ["EPH", "efesios", "Efésios"], ["PHI", "filipenses", "Filipenses"], ["COL", "colossenses", "Colossenses"],
  ["1TH", "1-tessalonicenses", "1 Tessalonicenses"], ["2TH", "2-tessalonicenses", "2 Tessalonicenses"], ["1TI", "1-timoteo", "1 Timóteo"],
  ["2TI", "2-timoteo", "2 Timóteo"], ["TIT", "tito", "Tito"], ["PHM", "filemom", "Filemom"], ["HEB", "hebreus", "Hebreus"],
  ["JAM", "tiago", "Tiago"], ["1PE", "1-pedro", "1 Pedro"], ["2PE", "2-pedro", "2 Pedro"], ["1JO", "1-joao", "1 João"],
  ["2JO", "2-joao", "2 João"], ["3JO", "3-joao", "3 João"], ["JUD", "judas", "Judas"], ["REV", "apocalipse", "Apocalipse"],
];

/** Códigos USFM (padrão do YouVersion) que diferem dos códigos dos arquivos da Bíblia Livre. */
const USFM: Record<string, string> = {SOL: "SNG", EZE: "EZK", JOE: "JOL", NAH: "NAM", MAR: "MRK", JOH: "JHN", PHI: "PHP", JAM: "JAS", "1JO": "1JN", "2JO": "2JN", "3JO": "3JN"};

export const LIVROS: Livro[] = DADOS.map(([codigo, slug, nome], i) => ({ codigo, usfm: USFM[codigo] ?? codigo, slug, nome, testamento: i < 39 ? "AT" : "NT" }));

export const VERSAO_LIVRE = {
  sigla: "BLIVRE",
  nome: "Bíblia Livre",
  atribuicao:
    "Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio e Marco Teles, 2018. Licença Creative Commons Atribuição 3.0 Brasil. Texto obtido em eBible.org.",
  licencaUrl: "https://creativecommons.org/licenses/by/3.0/br/",
};

const capitulos = indiceBlivre as Record<string, number>;

export function livroPorSlug(slug: string) {
  return LIVROS.find((l) => l.slug === slug) ?? null;
}

export function totalCapitulos(livro: Livro) {
  return capitulos[livro.codigo] ?? 0;
}

/** Versículos de um capítulo: lista de [número, texto]. */
export async function lerCapitulo(livro: Livro, capitulo: number): Promise<[number, string][] | null> {
  if (!Number.isInteger(capitulo) || capitulo < 1 || capitulo > totalCapitulos(livro)) return null;
  const dados = (await import(`@/data/biblia/blivre/${livro.codigo}.json`)).default as [number, string][][];
  return dados[capitulo - 1] ?? null;
}

/** Capítulo anterior e seguinte, atravessando livros. */
export function vizinhos(livro: Livro, capitulo: number) {
  const i = LIVROS.indexOf(livro);
  const anterior =
    capitulo > 1 ? { livro, capitulo: capitulo - 1 } : i > 0 ? { livro: LIVROS[i - 1], capitulo: totalCapitulos(LIVROS[i - 1]) } : null;
  const proximo =
    capitulo < totalCapitulos(livro) ? { livro, capitulo: capitulo + 1 } : i < LIVROS.length - 1 ? { livro: LIVROS[i + 1], capitulo: 1 } : null;
  return { anterior, proximo };
}

/* ---------- Versões do YouVersion Platform (licença Biblica Fast-track) ---------- */

export type VersaoYouVersion = { sigla: string; nome: string; id: number };

/** Versões licenciadas pelo YouVersion. O texto é buscado na hora e não é guardado (regra da licença). */
export const VERSOES_YOUVERSION: VersaoYouVersion[] = [{ sigla: "NVI", nome: "Nova Versão Internacional", id: 129 }];

export function chaveYouVersion() {
  return process.env.YVP_APP_KEY?.trim() || null;
}

export function versoesDisponiveis() {
  return [...(chaveYouVersion() ? VERSOES_YOUVERSION.map((v) => ({ sigla: v.sigla, nome: v.nome })) : []), { sigla: VERSAO_LIVRE.sigla, nome: VERSAO_LIVRE.nome }];
}

export type CapituloYouVersion = { html: string; atribuicao: string; fonteCss: string };
export let ultimoErroYouVersion = "";

/** Busca um capítulo no YouVersion. Sem cache próprio: a licença não permite guardar cópia do texto. */
export async function lerCapituloYouVersion(versao: VersaoYouVersion, livro: Livro, capitulo: number): Promise<CapituloYouVersion | null> {
  const chave = chaveYouVersion();
  if (!chave || !Number.isInteger(capitulo) || capitulo < 1 || capitulo > totalCapitulos(livro)) return null;
  const base = "https://api.youversion.com/v1";
  const headers = { "X-YVP-App-Key": chave };
  try {
    const [rp, rv] = await Promise.all([
      fetch(`${base}/bibles/${versao.id}/passages/${livro.usfm}.${capitulo}?format=html`, { headers, cache: "no-store" }),
      fetch(`${base}/bibles/${versao.id}`, { headers, cache: "no-store" }),
    ]);
    if (!rp.ok || !rv.ok) {
      ultimoErroYouVersion = `tamanho ${chave.length} espacos ${/\s/.test(process.env.YVP_APP_KEY ?? "")} | passagem ${rp.status} ${(await rp.clone().text()).slice(0, 160)} | versao ${rv.status} ${(await rv.clone().text()).slice(0, 160)}`;
      console.error("[youversion]", livro.usfm, capitulo, "passagem", rp.status, (await rp.text()).slice(0, 200), "versao", rv.status, (await rv.text()).slice(0, 200));
      return null;
    }
    const passagem = (await rp.json()) as { content?: string };
    const meta = (await rv.json()) as { copyright?: string; promotional_content?: string };
    const atribuicao = meta.copyright?.trim() || meta.promotional_content?.trim();
    if (!passagem.content || !atribuicao) {
      ultimoErroYouVersion = `sem conteudo: ${Object.keys(passagem).join(",")} / ${Object.keys(meta).join(",")}`;
      console.error("[youversion] sem conteudo ou atribuicao", Object.keys(passagem), Object.keys(meta));
      return null;
    }
    return { html: passagem.content, atribuicao, fonteCss: `${base}/fonts/1/stylesheet?app_key=${encodeURIComponent(chave)}` };
  } catch (e) {
    ultimoErroYouVersion = String(e);
    console.error("[youversion] erro", e);
    return null;
  }
}

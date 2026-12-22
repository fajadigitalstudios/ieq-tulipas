import type { NomeIcone } from "@/components/icone";
import { embaralhar } from "@/components/jogos-adultos/catalogo";
import { DIFICEIS, EXTRAS, FACEIS, FINAIS, MEDIAS, type Nivel, type P } from "@/components/jogos-adultos/banco-perguntas";

/** Pergunta na montagem do jogo. Em `ops`, a primeira é a certa (de 2 a 4 respostas). */
export type Pergunta = { id: string; tema: string; p: string; ops: string[]; ref: string; minha?: boolean };
/** Pergunta pronta para o telão, com as respostas embaralhadas. */
export type Q = { p: string; ops: string[]; certa: number; ref: string };

/** `ideias`: começos de pergunta que ajudam quem vai escrever. */
export type Tema = { id: string; nome: string; icone: NomeIcone; ideias: string[] };

/** Temas com perguntas prontas no site. */
export const TEMAS: Tema[] = [
  { id: "jesus", nome: "Vida de Jesus", icone: "cruz", ideias: ["Onde Jesus estava quando…", "O que Jesus respondeu quando…", "Quem estava com Jesus quando…"] },
  { id: "milagres", nome: "Parábolas e milagres", icone: "brilho", ideias: ["Na parábola de…, quem…", "O que Jesus fez para curar…", "O que a parábola de… ensina?"] },
  { id: "natal", nome: "Natal", icone: "presente", ideias: ["Quem recebeu a notícia de que…", "O que aconteceu depois que Jesus nasceu…", "Qual profeta falou que…"] },
  { id: "comeco", nome: "Criação e patriarcas", icone: "folha", ideias: ["Quem foi o pai de…", "O que Deus prometeu a…", "O que aconteceu depois que Noé…"] },
  { id: "povo", nome: "Moisés, Josué e juízes", icone: "bussola", ideias: ["O que Deus mandou Moisés…", "Quem venceu a batalha de…", "Qual juiz de Israel…"] },
  { id: "reis", nome: "Reis e profetas", icone: "coroa", ideias: ["Qual rei…", "Que mensagem o profeta… levou?", "O que aconteceu quando Elias…"] },
  { id: "mulheres", nome: "Mulheres da Bíblia", icone: "tulipa", ideias: ["Quem foi a mulher que…", "O que Ester fez para…", "Quem era a mãe de…"] },
  { id: "igreja", nome: "Igreja e apóstolos", icone: "pomba", ideias: ["Em que cidade Paulo…", "O que aconteceu no dia de…", "Quem viajava com Paulo quando…"] },
  { id: "livros", nome: "Livros da Bíblia", icone: "biblia", ideias: ["Em que livro está a história de…", "Quem escreveu…", "Complete o versículo:…"] },
];
/** Temas só de quem escreve a pergunta. */
export const TEMAS_MEUS: Tema[] = [
  { id: "estudo", nome: "Estudo ou pregação", icone: "livro", ideias: ["No estudo de hoje, vimos que…", "Qual foi o versículo principal de…", "O que aprendemos sobre…"] },
  { id: "nosso", nome: "Nossa igreja e grupo", icone: "igreja", ideias: ["Em que ano a nossa igreja…", "Quem do grupo…", "Em que dia da semana acontece…"] },
  { id: "livre", nome: "Outro assunto", icone: "balao", ideias: ["Verdadeiro ou falso:…", "Quantos… existem em…", "Quem cantou…"] },
];
export const nomeTema = (id: string) => [...TEMAS, ...TEMAS_MEUS].find((t) => t.id === id)?.nome ?? "Outro assunto";

/** Descobre o tema das perguntas que já existiam no Show do Milhão. */
function temaDe([p, , ref]: P): string {
  if (/Belém|nome do pai de João Batista|pai de João Batista|mãe de Jesus|anunciou a Maria|Em que cidade Jesus nasceu/.test(p)) return "natal";
  if (/Caná/.test(p)) return "milagres";
  if (/sogra|rainha|juíza|esposa de Isaque|mãe de Timóteo/.test(p)) return "mulheres";
  if (/^Gênesis/.test(ref)) return "comeco";
  if (/^(Êxodo|Números|Josué|Juízes)/.test(ref)) return "povo";
  if (/^(Mateus|Marcos|Lucas|João)/.test(ref) || /Jesus ressuscitou/.test(p)) return "jesus";
  if (/^(Atos|Romanos|\d (Coríntios|Timóteo)|Apocalipse)/.test(ref)) return "igreja";
  if (!ref || ref === "Obadias") return "livros";
  return "reis";
}

type DoSite = Pergunta & { nivel: Nivel };
const BANCO: DoSite[] = [
  ...([[1, FACEIS], [2, MEDIAS], [3, DIFICEIS], [4, FINAIS]] as [Nivel, P[]][]).flatMap(([nivel, lista]) => lista.map((x) => ({ nivel, tema: temaDe(x), p: x[0], ops: [...x[1]], ref: x[2] }))),
  ...EXTRAS.map(([tema, nivel, p, ops, ref]) => ({ nivel, tema, p, ops: [...ops], ref })),
].map((x, i) => ({ ...x, id: `site-${i}` }));

const limpa = ({ id, tema, p, ops, ref }: DoSite): Pergunta => ({ id, tema, p, ops, ref });
export const quantasDoTema = (tema: string) => BANCO.filter((x) => x.tema === tema).length;

/** Sorteia perguntas do site nos temas pedidos: começa fácil e vai apertando. */
export function sortear(total: number, temas: string[]): Pergunta[] {
  const pool = BANCO.filter((x) => !temas.length || temas.includes(x.tema));
  const n1 = Math.ceil(total * 0.4);
  const n2 = Math.ceil(total * 0.35);
  const cotas: Record<Nivel, number> = { 1: n1, 2: n2, 3: Math.max(0, total - n1 - n2 - 1), 4: 1 };
  const escolhidas = ([1, 2, 3, 4] as Nivel[]).flatMap((n) => embaralhar(pool.filter((x) => x.nivel === n)).slice(0, cotas[n]));
  // Tema com poucas perguntas de um nível: completa com as outras dele
  const faltam = total - escolhidas.length;
  const resto = faltam > 0 ? embaralhar(pool.filter((x) => !escolhidas.includes(x))).slice(0, faltam) : [];
  return [...escolhidas, ...resto].sort((a, b) => a.nivel - b.nivel).slice(0, total).map(limpa);
}

/** Uma pergunta do site que ainda não está na lista (ou null quando o tema acabou). */
export function outraDoSite(lista: Pergunta[], temas: string[]): Pergunta | null {
  const usadas = new Set(lista.map((x) => x.p));
  const livres = BANCO.filter((x) => !usadas.has(x.p) && (!temas.length || temas.includes(x.tema)));
  return livres.length ? limpa(embaralhar(livres)[0]) : null;
}

/** Deixa pronta para o telão, com as respostas em ordem sorteada. */
export function paraOTelao(lista: Pergunta[]): Q[] {
  return lista.map(({ p, ops, ref }) => {
    const ordem = embaralhar(ops.map((_, k) => k));
    return { p, ops: ordem.map((k) => ops[k]), certa: ordem.indexOf(0), ref };
  });
}

/** Lê o que veio do banco ou do aparelho sem confiar no formato. */
export function lerPerguntas(x: unknown): Pergunta[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((q) => q && typeof q.p === "string" && Array.isArray(q.ops) && q.ops.length >= 2 && q.ops.length <= 4 && q.ops.every((o: unknown) => typeof o === "string"))
    .map((q, i) => ({ id: String(q.id ?? `q-${i}`), tema: String(q.tema ?? "livre"), p: q.p, ops: q.ops, ref: typeof q.ref === "string" ? q.ref : "", minha: !!q.minha }))
    .slice(0, MAXIMO);
}
export const MAXIMO = 50;

import type { NomeIcone } from "@/components/icone";
import { embaralhar } from "@/components/jogos-adultos/catalogo";
import { DIFICEIS, FACEIS, FINAIS, MEDIAS, type P } from "@/components/jogos-adultos/banco-perguntas";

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

type Nivel = 1 | 2 | 3 | 4;
type Extra = [string, Nivel, string, [string, string, string, string], string];

const EXTRAS: Extra[] = [
  ["jesus", 1, "Quem batizou Jesus?", ["João Batista", "Pedro", "Zacarias", "Nicodemos"], "Mateus 3"],
  ["jesus", 1, "Em que rio Jesus foi batizado?", ["Jordão", "Nilo", "Eufrates", "Tigre"], "Mateus 3:13"],
  ["jesus", 2, "Montado em que Jesus entrou em Jerusalém?", ["Num jumentinho", "Num cavalo branco", "Num camelo", "Numa carruagem"], "Mateus 21"],

  ["milagres", 1, "O que Jesus usou para alimentar a multidão de cinco mil?", ["5 pães e 2 peixes", "2 pães e 5 peixes", "7 pães e 3 peixes", "12 pães e 7 peixes"], "João 6:9"],
  ["milagres", 1, "Quem Jesus ressuscitou depois de quatro dias no túmulo?", ["Lázaro", "Jairo", "Zaqueu", "Bartimeu"], "João 11"],
  ["milagres", 1, "O que o pai fez ao ver o filho pródigo voltando?", ["Correu e o abraçou", "Fechou a porta", "Mandou um servo", "Cobrou o dinheiro"], "Lucas 15:20"],
  ["milagres", 1, "Quem saiu do barco e andou sobre as águas até Jesus?", ["Pedro", "João", "Tiago", "André"], "Mateus 14:29"],
  ["milagres", 1, "Na parábola, quem parou para ajudar o homem ferido na estrada?", ["O samaritano", "O sacerdote", "O levita", "O soldado"], "Lucas 10"],
  ["milagres", 2, "Quantas ovelhas o pastor deixou para buscar a perdida?", ["99", "100", "50", "12"], "Lucas 15:4"],
  ["milagres", 2, "Dos dez leprosos curados, quantos voltaram para agradecer?", ["1", "3", "5", "10"], "Lucas 17:15-17"],
  ["milagres", 2, "Que cego de Jericó gritou: “Filho de Davi, tem misericórdia de mim”?", ["Bartimeu", "Malco", "Zaqueu", "Simeão"], "Marcos 10:46-47"],
  ["milagres", 2, "Na parábola do semeador, o que é a semente?", ["A palavra de Deus", "O dinheiro", "A igreja", "O mundo"], "Lucas 8:11"],
  ["milagres", 2, "O que a mulher doente havia doze anos tocou para ser curada?", ["A borda do manto de Jesus", "A mão de Jesus", "Os pés de Jesus", "O cajado de Pedro"], "Lucas 8:43-44"],
  ["milagres", 2, "Das dez virgens da parábola, quantas eram prudentes?", ["5", "3", "7", "10"], "Mateus 25:2"],
  ["milagres", 3, "Quantos cestos sobraram quando Jesus alimentou os cinco mil?", ["12", "7", "5", "2"], "Mateus 14:20"],
  ["milagres", 3, "Em que cidade um centurião pediu a Jesus a cura do seu servo?", ["Cafarnaum", "Belém", "Jericó", "Samaria"], "Mateus 8:5"],
  ["milagres", 3, "Em que tanque Jesus curou o homem enfermo havia 38 anos?", ["Betesda", "Siloé", "Giom", "Hebrom"], "João 5:2-9"],
  ["milagres", 4, "Em que cidade Jesus ressuscitou o filho de uma viúva?", ["Naim", "Caná", "Betânia", "Corazim"], "Lucas 7:11"],

  ["natal", 1, "Onde Maria deitou Jesus quando ele nasceu?", ["Numa manjedoura", "Num berço de ouro", "Num barco", "Num cesto no rio"], "Lucas 2:7"],
  ["natal", 1, "O que guiou os magos até Jesus?", ["Uma estrela", "Uma nuvem", "Uma pomba", "Um pastor"], "Mateus 2:9"],
  ["natal", 1, "Quem estava no campo e ouviu dos anjos que Jesus nasceu?", ["Os pastores", "Os pescadores", "Os soldados", "Os sacerdotes"], "Lucas 2:8-11"],
  ["natal", 1, "Com quem Maria era casada?", ["José", "Zacarias", "João", "Simeão"], "Mateus 1:18-24"],
  ["natal", 2, "O que significa o nome Emanuel?", ["Deus conosco", "Filho do rei", "Príncipe da paz", "Luz do mundo"], "Mateus 1:23"],
  ["natal", 2, "Quais presentes os magos levaram?", ["Ouro, incenso e mirra", "Ouro, prata e bronze", "Mel, leite e pão", "Vinho, azeite e trigo"], "Mateus 2:11"],
  ["natal", 2, "Que rei quis matar o menino Jesus?", ["Herodes", "Pilatos", "César", "Nabucodonosor"], "Mateus 2:13"],
  ["natal", 2, "Para onde José fugiu com Maria e o menino?", ["Egito", "Síria", "Babilônia", "Roma"], "Mateus 2:14"],
  ["natal", 2, "Que parenta de Maria também esperava um bebê?", ["Isabel", "Marta", "Ana", "Salomé"], "Lucas 1:36"],
  ["natal", 3, "Que imperador mandou fazer o recenseamento quando Jesus nasceu?", ["César Augusto", "Tibério", "Nero", "Cláudio"], "Lucas 2:1"],
  ["natal", 3, "Que homem justo pegou o menino Jesus nos braços no templo?", ["Simeão", "Zacarias", "Nicodemos", "Gamaliel"], "Lucas 2:25-28"],
  ["natal", 3, "Que profeta anunciou que o Messias viria de Belém?", ["Miqueias", "Jonas", "Amós", "Ageu"], "Miqueias 5:2"],
  ["natal", 4, "Que profetisa idosa falou do menino Jesus no templo?", ["Ana", "Hulda", "Débora", "Isabel"], "Lucas 2:36-38"],

  ["comeco", 1, "O que Deus criou no primeiro dia?", ["A luz", "Os animais", "O homem", "As plantas"], "Gênesis 1:3-5"],
  ["comeco", 1, "Que sinal Deus colocou nas nuvens depois do dilúvio?", ["O arco-íris", "Uma estrela", "Um anjo", "O sol"], "Gênesis 9:13"],
  ["comeco", 1, "Que presente Jacó deu a José e deixou os irmãos com inveja?", ["Uma túnica", "Um cavalo", "Um anel", "Uma espada"], "Gênesis 37:3-4"],
  ["comeco", 2, "Como se chamava o irmão gêmeo de Jacó?", ["Esaú", "Ismael", "Labão", "Abel"], "Gênesis 25"],
  ["comeco", 2, "Quantos filhos homens Jacó teve?", ["12", "10", "7", "2"], "Gênesis 35:22"],
  ["comeco", 2, "Em que a mulher de Ló se transformou ao olhar para trás?", ["Numa estátua de sal", "Numa pedra", "Numa árvore", "Em cinza"], "Gênesis 19:26"],

  ["povo", 1, "O que Deus mandou do céu para alimentar o povo no deserto?", ["Maná", "Trigo", "Figos", "Mel"], "Êxodo 16"],
  ["povo", 1, "Onde o bebê Moisés foi colocado para ser salvo?", ["Num cesto no rio", "Numa caverna", "Numa manjedoura", "Num poço"], "Êxodo 2:3"],
  ["povo", 2, "De onde Deus falou com Moisés no deserto?", ["De uma sarça em chamas", "De uma caverna", "De um poço", "De um trono"], "Êxodo 3"],
  ["povo", 2, "Por quantos anos o povo de Israel andou no deserto?", ["40", "7", "12", "70"], "Números 14:33"],
  ["povo", 2, "Que irmão de Moisés falava por ele?", ["Arão", "Calebe", "Josué", "Hur"], "Êxodo 4:14-16"],
  ["povo", 3, "Quais espias confiaram que Deus daria a terra?", ["Josué e Calebe", "Arão e Hur", "Datã e Abirão", "Nadabe e Abiú"], "Números 14:6-8"],

  ["reis", 1, "Que instrumento Davi tocava para acalmar Saul?", ["Harpa", "Trombeta", "Flauta", "Tambor"], "1 Samuel 16:23"],
  ["reis", 2, "Que rei construiu o primeiro templo em Jerusalém?", ["Salomão", "Davi", "Saul", "Josias"], "1 Reis 6"],
  ["reis", 2, "Em que monte Elias desafiou os profetas de Baal?", ["Carmelo", "Sinai", "Sião", "Hermom"], "1 Reis 18"],
  ["reis", 3, "Que comandante sírio mergulhou sete vezes no Jordão e foi curado?", ["Naamã", "Geazi", "Hamã", "Joabe"], "2 Reis 5"],

  ["mulheres", 1, "Quem foi a primeira mulher?", ["Eva", "Sara", "Rebeca", "Raquel"], "Gênesis 3:20"],
  ["mulheres", 1, "Quem foi mãe de Isaque já idosa?", ["Sara", "Agar", "Rebeca", "Lia"], "Gênesis 21"],
  ["mulheres", 2, "Que irmã de Lázaro estava ocupada com muito serviço?", ["Marta", "Maria", "Joana", "Salomé"], "Lucas 10:40"],
  ["mulheres", 2, "Quem orou pedindo um filho e foi mãe de Samuel?", ["Ana", "Penina", "Noemi", "Mical"], "1 Samuel 1"],
  ["mulheres", 2, "Que mulher de Jericó escondeu os espias?", ["Raabe", "Dalila", "Rute", "Débora"], "Josué 2"],
  ["mulheres", 2, "Para quem Jesus apareceu junto ao túmulo, chamando-a pelo nome?", ["Maria Madalena", "Marta", "Isabel", "Susana"], "João 20:16"],
  ["mulheres", 3, "Que vendedora de púrpura recebeu Paulo em sua casa?", ["Lídia", "Priscila", "Febe", "Dorcas"], "Atos 16:14-15"],
  ["mulheres", 3, "Que irmã de Moisés celebrou com tamborim depois do mar?", ["Miriã", "Zípora", "Joquebede", "Débora"], "Êxodo 15:20"],
  ["mulheres", 3, "Como se chamava a sogra de Rute?", ["Noemi", "Orfa", "Ana", "Penina"], "Rute 1"],
  ["mulheres", 3, "Quem era a esposa de Áquila, amiga de Paulo?", ["Priscila", "Safira", "Eunice", "Drusila"], "Atos 18:2"],
  ["mulheres", 4, "Como se chamava a mãe de Moisés?", ["Joquebede", "Zípora", "Miriã", "Eliseba"], "Êxodo 6:20"],

  ["igreja", 1, "Em que festa o Espírito Santo desceu sobre os discípulos?", ["Pentecostes", "Páscoa", "Tabernáculos", "Purim"], "Atos 2"],
  ["igreja", 1, "Na armadura de Deus, o que é a fé?", ["O escudo", "A espada", "O capacete", "O cinto"], "Efésios 6:16"],
  ["igreja", 2, "Quem caiu ao chão no caminho de Damasco ao ver uma luz?", ["Saulo", "Pedro", "Barnabé", "Estêvão"], "Atos 9"],
  ["igreja", 2, "Quem cantava com Paulo na prisão em Filipos?", ["Silas", "Timóteo", "Lucas", "Tito"], "Atos 16:25"],
  ["igreja", 2, "Em que carta Paulo escreve que o amor é paciente e bondoso?", ["1 Coríntios", "Romanos", "Gálatas", "Filipenses"], "1 Coríntios 13:4"],
  ["igreja", 3, "Em que cidade os discípulos foram chamados cristãos pela primeira vez?", ["Antioquia", "Jerusalém", "Roma", "Corinto"], "Atos 11:26"],
  ["igreja", 3, "A quem Filipe explicou as Escrituras numa carruagem?", ["Ao eunuco etíope", "A Cornélio", "A Simão, o mago", "Ao carcereiro"], "Atos 8:26-35"],
  ["igreja", 3, "Que centurião recebeu Pedro em casa e creu?", ["Cornélio", "Júlio", "Félix", "Lísias"], "Atos 10"],
  ["igreja", 3, "Em que ilha uma cobra picou Paulo e ele não sofreu nada?", ["Malta", "Patmos", "Creta", "Chipre"], "Atos 28:1-5"],
  ["igreja", 4, "Que jovem caiu da janela enquanto Paulo falava?", ["Êutico", "Trófimo", "Demas", "Tíquico"], "Atos 20:9"],

  ["livros", 1, "Qual livro da Bíblia tem mais capítulos?", ["Salmos", "Gênesis", "Isaías", "Mateus"], ""],
  ["livros", 1, "Quais são os quatro evangelhos?", ["Mateus, Marcos, Lucas e João", "Mateus, Pedro, Paulo e João", "Marcos, Lucas, Atos e Romanos", "Lucas, João, Tiago e Judas"], ""],
  ["livros", 1, "Que livro conta a saída do povo do Egito?", ["Êxodo", "Levítico", "Josué", "Rute"], ""],
  ["livros", 2, "Quantos salmos tem o livro de Salmos?", ["150", "119", "100", "66"], ""],
  ["livros", 2, "Qual é o último livro do Antigo Testamento?", ["Malaquias", "Zacarias", "Daniel", "Ageu"], ""],
  ["livros", 2, "Quem escreveu o livro de Atos?", ["Lucas", "Paulo", "Pedro", "João"], "Atos 1:1"],
  ["livros", 3, "Qual é o capítulo mais longo da Bíblia?", ["Salmo 119", "Gênesis 1", "Isaías 53", "Mateus 5"], "Salmos 119"],
  ["livros", 3, "Qual destes livros faz parte do Pentateuco?", ["Levítico", "Josué", "Rute", "Juízes"], ""],
];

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

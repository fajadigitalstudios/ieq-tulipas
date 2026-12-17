/**
 * "Montar por tema": a pessoa diz o que está vivendo e recebe temas prontos,
 * cada um com uma passagem-base, pontos de pregação (cada ponto com um versículo)
 * e versículos recomendados. Serve de base para o devocional ou o esboço.
 * Conteúdo de exemplo, aguardando validação da igreja.
 *
 * Cada linha de `temas`:
 * slug | título | ideia central | passagem-base | ponto = ref ; ponto = ref ; ponto = ref | ref, ref, ref, ref | aplicação
 */

import type { NomeIcone } from "@/components/icone";

export type Situacao = { slug: string; nome: string; icone: NomeIcone; temas: string };

export type PontoTema = { titulo: string; ref: string };
export type TemaEsboco = {
  slug: string;
  titulo: string;
  ideia: string;
  base: string;
  pontos: PontoTema[];
  recomendados: string[];
  aplicacao: string;
  situacao: string;
};

const SITUACOES: Situacao[] = [
  {
    slug: "feliz",
    nome: "Feliz",
    icone: "sorriso",
    temas: `
alegria-que-vem-de-deus | Alegria que vem de Deus | A verdadeira alegria não depende das circunstâncias, mas da presença de Deus. | Salmos 16:5-11 | A alegria tem fonte: a presença de Deus = Salmos 16:11 ; A alegria é fruto do Espírito = Gálatas 5:22 ; A alegria é a nossa força = Neemias 8:10 | Filipenses 4:4, Salmos 126:3, João 15:11, Romanos 15:13 | Conte para alguém hoje uma coisa boa que Deus fez, e transforme a sua alegria em testemunho.
dias-bons-e-gratidao | Como viver bem os dias bons | Nos dias bons precisamos lembrar de quem vem a bênção para não nos esquecermos de Deus. | Deuteronômio 8:10-18 | Lembre quem deu a bênção = Deuteronômio 8:18 ; Toda boa dádiva vem do alto = Tiago 1:17 ; Use a bênção para abençoar = 2 Coríntios 9:8 | Eclesiastes 7:14, Salmos 103:2, Provérbios 10:22, 1 Timóteo 6:17 | Escolha uma forma prática de repartir algo do que Deus deu a você esta semana.
celebrar-com-deus | Celebrar com Deus | Deus gosta de festa e de gente alegre que reconhece o que Ele fez. | Lucas 15:20-24 | O Pai corre ao nosso encontro = Lucas 15:20 ; Há festa quando alguém volta = Lucas 15:7 ; Alegrai-vos com os que se alegram = Romanos 12:15 | Salmos 118:24, Sofonias 3:17, Salmos 100:2, Isaías 61:10 | Celebre com sua família algo que Deus fez e termine com uma oração de gratidão.
`,
  },
  {
    slug: "grato",
    nome: "Agradecido",
    icone: "maos",
    temas: `
nao-te-esquecas | Não te esqueças dos benefícios | Gratidão é memória: quem lembra do que Deus fez, adora melhor e confia mais. | Salmos 103:1-12 | Ele perdoa e sara = Salmos 103:3 ; Ele coroa de bondade = Salmos 103:4 ; Ele é misericordioso = Salmos 103:8 | Salmos 136:1, Lamentações 3:22-23, 1 Crônicas 16:34, Salmos 9:1 | Escreva uma lista de dez coisas que Deus fez por você neste ano.
o-que-voltou | O que voltou para agradecer | Dez foram curados, mas só um voltou. A gratidão nos aproxima de Jesus. | Lucas 17:11-19 | Todos clamaram = Lucas 17:13 ; Só um voltou = Lucas 17:15 ; A gratidão trouxe salvação = Lucas 17:19 | Colossenses 3:15, Salmos 107:1, Hebreus 12:28, Efésios 5:20 | Volte para agradecer: diga obrigado a Deus e a uma pessoa que abençoou você.
em-tudo-dai-gracas | Em tudo dai graças | Agradecer em tudo não é agradecer pelo mal, é reconhecer Deus no meio de tudo. | 1 Tessalonicenses 5:16-18 | Sempre alegres = 1 Tessalonicenses 5:16 ; Orai sem cessar = 1 Tessalonicenses 5:17 ; Em tudo dai graças = 1 Tessalonicenses 5:18 | Habacuque 3:17-18, Filipenses 4:6, Salmos 34:1, Atos 16:25 | Num momento difícil desta semana, pare e agradeça por três coisas.
`,
  },
  {
    slug: "ansioso",
    nome: "Ansioso",
    icone: "ondas",
    temas: `
nao-andeis-ansiosos | Não andeis ansiosos | A ansiedade diminui quando a oração aumenta. | Filipenses 4:4-9 | Troque a preocupação por oração = Filipenses 4:6 ; A paz de Deus guarda o coração = Filipenses 4:7 ; Escolha no que pensar = Filipenses 4:8 | 1 Pedro 5:7, Mateus 6:34, Isaías 26:3, Salmos 94:19 | Transforme cada preocupação de hoje num pedido escrito e entregue a Deus.
olhai-as-aves | Olhai as aves do céu | Se Deus cuida das aves e dos lírios, cuidará muito mais de você. | Mateus 6:25-34 | Você vale mais que as aves = Mateus 6:26 ; Preocupação não acrescenta nada = Mateus 6:27 ; Busque primeiro o Reino = Mateus 6:33 | Salmos 55:22, Lucas 12:7, Filipenses 4:19, Salmos 23:1 | Viva um dia de cada vez: o que Deus quer que você faça somente hoje?
paz-na-tempestade | Paz no meio da tempestade | Jesus está no barco, e a tempestade obedece a Ele. | Marcos 4:35-41 | A tempestade vem até para quem obedece = Marcos 4:37 ; Jesus está no barco = Marcos 4:38 ; Uma palavra dEle traz bonança = Marcos 4:39 | João 14:27, Isaías 43:2, Salmos 46:1, João 16:33 | Ore dizendo o nome da sua tempestade e declare que Jesus está no barco com você.
`,
  },
  {
    slug: "triste",
    nome: "Triste",
    icone: "lua",
    temas: `
deus-perto-dos-quebrantados | Deus perto dos quebrantados | Deus não se afasta de quem chora; é ali que Ele chega mais perto. | Salmos 34:15-22 | Deus ouve o clamor = Salmos 34:17 ; Ele está perto do coração quebrado = Salmos 34:18 ; Ele livra de todas as aflições = Salmos 34:19 | Salmos 147:3, Mateus 5:4, Salmos 30:5, Apocalipse 21:4 | Conte a Deus com sinceridade o que está doendo, e conte também a alguém de confiança.
por-que-estas-abatida | Por que estás abatida, ó minha alma? | Podemos conversar com a nossa própria alma e lembrá-la de esperar em Deus. | Salmos 42:1-11 | A alma tem sede de Deus = Salmos 42:2 ; Converse com sua alma = Salmos 42:5 ; De dia e de noite Deus cuida = Salmos 42:8 | Salmos 43:5, Isaías 61:3, Romanos 15:13, 2 Coríntios 1:3-4 | Escreva o que você diria para a sua alma hoje, usando o Salmo 42:5.
jesus-chorou | Jesus chorou | Jesus entende a nossa dor porque também chorou. | João 11:32-44 | Jesus vê a nossa dor = João 11:33 ; Jesus chorou junto = João 11:35 ; Jesus tem a última palavra = João 11:43 | Hebreus 4:15, Isaías 53:3, Salmos 56:8, Romanos 12:15 | Lembre que Jesus entende você e permita-se ser consolado por Ele e pela igreja.
`,
  },
  {
    slug: "luto",
    nome: "Luto",
    icone: "pomba",
    temas: `
eu-sou-a-ressurreicao | Eu sou a ressurreição e a vida | Para quem crê em Jesus, a morte não tem a última palavra. | João 11:17-27 | Marta trouxe sua dor a Jesus = João 11:21 ; Jesus é a ressurreição = João 11:25 ; Crês isto? = João 11:26 | 1 Tessalonicenses 4:13-14, 1 Coríntios 15:55, Apocalipse 21:4, Salmos 116:15 | Entregue a sua saudade a Jesus e lembre das promessas de reencontro.
consolo-no-luto | Bem-aventurados os que choram | Deus não proíbe o choro; Ele promete consolo. | Mateus 5:1-4 | Chorar não é falta de fé = Mateus 5:4 ; O Deus de toda consolação = 2 Coríntios 1:3 ; Ele sara os quebrantados = Salmos 147:3 | Salmos 23:4, Isaías 41:10, João 14:1-3, Romanos 8:38-39 | Aceite o cuidado da igreja: deixe alguém orar com você esta semana.
na-casa-do-pai | Na casa do Pai há muitas moradas | Jesus foi preparar lugar; a esperança cristã é um lar eterno. | João 14:1-6 | Não se turbe o coração = João 14:1 ; Jesus prepara lugar = João 14:2 ; Ele virá nos buscar = João 14:3 | 2 Coríntios 5:1, Filipenses 1:21, Apocalipse 7:17, Salmos 30:5 | Agradeça a Deus pela vida de quem partiu e firme sua esperança no Céu.
`,
  },
  {
    slug: "medo",
    nome: "Com medo",
    icone: "leao",
    temas: `
nao-temas | Não temas, eu sou contigo | O antídoto do medo é a presença de Deus. | Isaías 41:8-13 | Deus está com você = Isaías 41:10 ; Ele fortalece e ajuda = Isaías 41:10 ; Ele segura a sua mão = Isaías 41:13 | Josué 1:9, Salmos 27:1, 2 Timóteo 1:7, Salmos 56:3 | Escreva o seu medo e, ao lado, uma promessa de Deus que responde a ele.
o-senhor-e-meu-pastor | O Senhor é o meu pastor | Mesmo no vale da sombra da morte, o Pastor está conosco. | Salmos 23 | O Pastor cuida = Salmos 23:1 ; No vale Ele está junto = Salmos 23:4 ; Bondade me seguirá = Salmos 23:6 | João 10:11, Isaías 40:11, Salmos 91:1-2, Hebreus 13:6 | Leia o Salmo 23 em voz alta todas as noites desta semana.
davi-e-golias | Davi e o gigante | O tamanho do gigante não muda o tamanho do nosso Deus. | 1 Samuel 17:32-50 | Lembre do que Deus já fez = 1 Samuel 17:37 ; Vá em nome do Senhor = 1 Samuel 17:45 ; A batalha é do Senhor = 1 Samuel 17:47 | Romanos 8:31, Salmos 118:6, Deuteronômio 31:6, Isaías 43:1 | Qual é o seu gigante? Ore declarando que a batalha é do Senhor.
`,
  },
  {
    slug: "doenca",
    nome: "Doença",
    icone: "coracao",
    temas: `
jesus-cura | Jesus Cura | A cura é parte do Evangelho: Jesus levou as nossas enfermidades. | Isaías 53:3-5 | Ele levou nossas dores = Isaías 53:4 ; Pelas suas feridas fomos sarados = Isaías 53:5 ; Jesus cumpriu isso curando = Mateus 8:16-17 | Tiago 5:14-15, Êxodo 15:26, Salmos 103:3, Marcos 5:34 | Peça aos pastores e irmãos para orarem por você, como ensina Tiago 5.
toque-de-fe | O toque da fé | A mulher que tocou na roupa de Jesus mostra que a fé busca Jesus mesmo no meio da multidão. | Marcos 5:25-34 | Ela já tinha tentado de tudo = Marcos 5:26 ; A fé vai até Jesus = Marcos 5:28 ; Jesus chama de filha = Marcos 5:34 | Mateus 9:35, Jeremias 17:14, Salmos 41:3, 3 João 1:2 | Vá até Jesus em oração com a mesma fé: conte para Ele tudo o que você já passou.
graca-que-basta | A minha graça te basta | Mesmo quando a resposta demora, a graça de Deus sustenta. | 2 Coríntios 12:7-10 | Paulo orou três vezes = 2 Coríntios 12:8 ; A graça basta = 2 Coríntios 12:9 ; Na fraqueza somos fortes = 2 Coríntios 12:10 | Isaías 40:29, Romanos 8:28, Salmos 73:26, Filipenses 4:13 | Continue orando por cura e peça a Deus graça para cada dia do tratamento.
`,
  },
  {
    slug: "trabalho",
    nome: "Trabalho",
    icone: "engrenagem",
    temas: `
trabalhar-para-o-senhor | Trabalhar para o Senhor | Todo trabalho feito com dedicação pode ser adoração a Deus. | Colossenses 3:22-24 | Trabalhe de coração = Colossenses 3:23 ; Para o Senhor e não para homens = Colossenses 3:23 ; Deus recompensa = Colossenses 3:24 | Provérbios 22:29, Eclesiastes 9:10, 1 Coríntios 10:31, Provérbios 16:3 | Escolha uma tarefa do seu trabalho para fazer esta semana como se fosse para Jesus.
jose-fiel-onde-estava | José: fiel onde estava | José prosperou como escravo e como preso porque Deus estava com ele. | Gênesis 39:1-6 | O Senhor estava com José = Gênesis 39:2 ; A bênção chega ao patrão = Gênesis 39:5 ; Fidelidade nas pequenas coisas = Lucas 16:10 | Gênesis 39:21-23, Salmos 1:3, Josué 1:8, Provérbios 3:5-6 | Seja fiel no lugar onde você está hoje, mesmo que não seja o lugar dos seus sonhos.
desemprego-e-provisao | Quando falta trabalho | Deus é provedor e abre portas no tempo certo. | 1 Reis 17:8-16 | Deus manda para o lugar certo = 1 Reis 17:9 ; Não temas, faze primeiro = 1 Reis 17:13 ; A farinha não acabou = 1 Reis 17:16 | Filipenses 4:19, Mateus 6:33, Salmos 37:25, Apocalipse 3:8 | Ore todos os dias por uma porta aberta e procure com diligência, confiando no Provedor.
`,
  },
  {
    slug: "familia",
    nome: "Família",
    icone: "casa",
    temas: `
eu-e-minha-casa | Eu e a minha casa serviremos ao Senhor | Uma família firme começa com uma decisão. | Josué 24:14-15 | Escolher a quem servir = Josué 24:15 ; Ensinar dentro de casa = Deuteronômio 6:6-7 ; A casa sobre a rocha = Mateus 7:24-25 | Salmos 127:1, Atos 16:31, Provérbios 22:6, Efésios 6:4 | Faça um momento de oração em família esta semana, mesmo que curto.
amor-em-casa | O amor dentro de casa | O amor de 1 Coríntios 13 começa a ser praticado em casa. | 1 Coríntios 13:4-8 | O amor é paciente = 1 Coríntios 13:4 ; O amor não guarda rancor = 1 Coríntios 13:5 ; O amor nunca falha = 1 Coríntios 13:8 | Efésios 4:2-3, Colossenses 3:13-14, Efésios 5:25, 1 Pedro 4:8 | Escolha uma pessoa da família e demonstre amor de um jeito prático hoje.
familia-restaurada | Família restaurada | Deus é especialista em restaurar o que parecia perdido. | Gênesis 45:1-15 | José escolheu perdoar = Gênesis 45:5 ; Deus transformou o mal em bem = Gênesis 50:20 ; O abraço que restaura = Gênesis 45:15 | Malaquias 4:6, Joel 2:25, Lucas 15:20, Romanos 12:18 | Dê um passo de paz com alguém da família: uma mensagem, uma ligação, um pedido de perdão.
`,
  },
  {
    slug: "financas",
    nome: "Finanças",
    icone: "caixa",
    temas: `
deus-proverá | O Senhor proverá | Deus vê a necessidade antes de nós e prepara a provisão. | Gênesis 22:7-14 | Deus proverá = Gênesis 22:8 ; A provisão estava preparada = Gênesis 22:13 ; Jeová-Jiré = Gênesis 22:14 | Filipenses 4:19, Mateus 6:31-33, Salmos 34:10, 2 Coríntios 9:8 | Faça uma lista das suas necessidades e entregue cada uma a Deus em oração.
mordomia | Fiel no pouco | Deus confia mais a quem administra bem o que já tem. | Lucas 16:10-13 | Fiel no pouco, fiel no muito = Lucas 16:10 ; Ninguém serve a dois senhores = Lucas 16:13 ; Planejar antes de construir = Lucas 14:28 | Provérbios 21:5, Malaquias 3:10, Provérbios 22:7, 1 Timóteo 6:6-8 | Anote todos os seus gastos por uma semana e peça sabedoria a Deus para organizar.
contentamento | Aprendi a contentar-me | Contentamento é liberdade: a paz não depende do saldo. | Filipenses 4:10-19 | Contentamento se aprende = Filipenses 4:11 ; Tudo posso nAquele que me fortalece = Filipenses 4:13 ; Deus supre = Filipenses 4:19 | Hebreus 13:5, 1 Timóteo 6:10, Mateus 6:19-21, Provérbios 30:8 | Agradeça hoje pelo que você já tem antes de pedir qualquer coisa.
`,
  },
  {
    slug: "sozinho",
    nome: "Sozinho",
    icone: "usuario",
    temas: `
nunca-te-deixarei | Nunca te deixarei | A solidão é real, mas Deus prometeu nunca nos abandonar. | Hebreus 13:5-6 | Deus não abandona = Hebreus 13:5 ; O Senhor é o meu ajudador = Hebreus 13:6 ; Estou convosco todos os dias = Mateus 28:20 | Salmos 139:7-10, Isaías 49:15, Deuteronômio 31:8, Salmos 27:10 | Lembre todo dia desta semana: eu não estou sozinho, Deus está comigo.
deus-faz-familia | Deus faz o solitário habitar em família | Deus usa a igreja para ser família de quem está só. | Salmos 68:4-6 | Pai dos órfãos = Salmos 68:5 ; Deus dá família ao solitário = Salmos 68:6 ; A igreja vivia junta = Atos 2:44-47 | Eclesiastes 4:9-10, Hebreus 10:24-25, Romanos 12:10, Gálatas 6:2 | Participe de um grupo ou célula da igreja nesta semana.
elias-debaixo-do-zimbro | Elias debaixo do zimbro | Até um grande profeta se sentiu sozinho, e Deus cuidou dele com carinho. | 1 Reis 19:1-18 | Elias quis desistir = 1 Reis 19:4 ; Deus deu pão e descanso = 1 Reis 19:5-7 ; Você não está só = 1 Reis 19:18 | Salmos 34:18, Isaías 40:31, Mateus 11:28, João 14:18 | Cuide do corpo, descanse e converse com alguém sobre como você está.
`,
  },
  {
    slug: "fe-fraca",
    nome: "Fé fraca",
    icone: "lampada",
    temas: `
ajuda-minha-incredulidade | Ajuda a minha incredulidade | Jesus recebe até uma fé pequena e cheia de dúvidas. | Marcos 9:17-27 | Tudo é possível ao que crê = Marcos 9:23 ; Eu creio, ajuda a minha incredulidade = Marcos 9:24 ; Jesus levanta = Marcos 9:27 | Mateus 17:20, Hebreus 11:1, Romanos 10:17, Lucas 17:5 | Seja honesto com Deus sobre suas dúvidas e leia um Evangelho nesta semana.
pedro-sobre-as-aguas | Pedro sobre as águas | Quando tiramos os olhos de Jesus afundamos, mas Ele estende a mão. | Mateus 14:22-33 | Jesus chama: vem = Mateus 14:29 ; Olhou para o vento e afundou = Mateus 14:30 ; Jesus estende a mão = Mateus 14:31 | Hebreus 12:2, Isaías 26:3, Tiago 1:5-6, Salmos 121:1-2 | Identifique o vento que tem tirado seus olhos de Jesus e volte o olhar para Ele.
tome-perto | Tomé: de dúvida a adoração | Jesus vai ao encontro de quem duvida. | João 20:24-29 | Tomé precisava ver = João 20:25 ; Jesus foi até Tomé = João 20:27 ; Senhor meu e Deus meu = João 20:28 | João 20:31, 2 Timóteo 1:12, Hebreus 11:6, Romanos 8:38-39 | Converse com um pastor ou líder sobre suas dúvidas. Perguntar faz parte da fé.
`,
  },
  {
    slug: "culpa",
    nome: "Preciso de perdão",
    icone: "cruz",
    temas: `
cria-em-mim-um-coracao-puro | Cria em mim um coração puro | O arrependimento sincero abre a porta para a restauração. | Salmos 51:1-12 | Reconhecer o pecado = Salmos 51:3 ; Pedir purificação = Salmos 51:10 ; Pedir a alegria de volta = Salmos 51:12 | 1 João 1:9, Isaías 1:18, Atos 3:19, Provérbios 28:13 | Confesse a Deus com sinceridade e, se for preciso, peça perdão a quem você feriu.
o-filho-prodigo | O filho que voltou | O Pai não espera você ficar limpo para correr ao seu encontro. | Lucas 15:11-24 | Caiu em si = Lucas 15:17 ; Levantou e voltou = Lucas 15:20 ; O Pai correu e abraçou = Lucas 15:20 | Romanos 8:1, Miqueias 7:18-19, Salmos 103:12, Efésios 1:7 | Volte para casa: faça hoje uma oração de recomeço com o Pai.
nenhuma-condenacao | Nenhuma condenação | Em Cristo a culpa foi paga e a vida pode recomeçar. | João 8:1-11 | Todos pecaram = João 8:7 ; Jesus não condena = João 8:11 ; Vai e não peques mais = João 8:11 | Romanos 8:1, 2 Coríntios 5:17, Hebreus 10:17, Isaías 43:25 | Quando a culpa voltar, leia Romanos 8:1 em voz alta.
`,
  },
  {
    slug: "magoa",
    nome: "Mágoa ou raiva",
    icone: "chama",
    temas: `
perdoar-setenta-vezes-sete | Perdoar setenta vezes sete | Perdoar não é esquecer a dor, é entregar a dívida a Deus. | Mateus 18:21-35 | Quantas vezes perdoar? = Mateus 18:22 ; Fomos perdoados de muito = Mateus 18:27 ; Perdoar de coração = Mateus 18:35 | Efésios 4:32, Colossenses 3:13, Marcos 11:25, Lucas 6:37 | Escreva o nome de quem você precisa perdoar e entregue essa pessoa a Deus em oração.
irai-vos-e-nao-pequeis | Irai-vos e não pequeis | Sentir raiva não é pecado; o que fazemos com ela é que importa. | Efésios 4:25-32 | Não deixe o sol se pôr = Efésios 4:26 ; Não dê lugar ao diabo = Efésios 4:27 ; Sede benignos = Efésios 4:32 | Tiago 1:19-20, Provérbios 15:1, Romanos 12:19-21, Salmos 37:8 | Antes de responder a alguém com raiva, ore e espere um dia.
jose-perdoa-os-irmaos | José perdoa os irmãos | Deus pode transformar o mal que nos fizeram em bem. | Gênesis 50:15-21 | José chorou = Gênesis 50:17 ; Deus tornou o mal em bem = Gênesis 50:20 ; José cuidou de quem o feriu = Gênesis 50:21 | Romanos 8:28, Romanos 12:17, 1 Pedro 3:9, Lucas 23:34 | Ore abençoando quem feriu você. Isso liberta o seu coração.
`,
  },
  {
    slug: "recomeco",
    nome: "Recomeço",
    icone: "recomecar",
    temas: `
eis-que-faco-coisa-nova | Eis que faço coisa nova | Deus não está preso ao seu passado; Ele abre caminho no deserto. | Isaías 43:16-21 | Não lembreis das coisas passadas = Isaías 43:18 ; Deus faz coisa nova = Isaías 43:19 ; Caminho no deserto = Isaías 43:19 | 2 Coríntios 5:17, Lamentações 3:22-23, Filipenses 3:13-14, Apocalipse 21:5 | Escolha um hábito novo com Deus para começar nesta semana.
pedro-restaurado | Pedro restaurado | Jesus restaura quem caiu e devolve o chamado. | João 21:15-19 | Amas-me? = João 21:15 ; Apascenta as minhas ovelhas = João 21:17 ; Segue-me = João 21:19 | Miqueias 7:8, Salmos 37:23-24, Provérbios 24:16, Joel 2:25 | Responda hoje para Jesus: Senhor, Tu sabes que eu Te amo.
nascer-de-novo | Nascer de novo | O maior recomeço é nascer de novo pelo Espírito. | João 3:1-17 | É preciso nascer de novo = João 3:3 ; Nascer da água e do Espírito = João 3:5 ; Deus amou o mundo = João 3:16 | 2 Coríntios 5:17, Tito 3:5, Ezequiel 36:26, Romanos 6:4 | Se ainda não fez, entregue sua vida a Jesus; se já fez, renove esse compromisso hoje.
`,
  },
  {
    slug: "decisao",
    nome: "Decisão difícil",
    icone: "bussola",
    temas: `
confia-no-senhor | Confia no Senhor de todo o coração | Deus endireita o caminho de quem O reconhece em tudo. | Provérbios 3:1-8 | Confie de todo o coração = Provérbios 3:5 ; Reconheça Deus em tudo = Provérbios 3:6 ; Não seja sábio aos próprios olhos = Provérbios 3:7 | Salmos 32:8, Tiago 1:5, Isaías 30:21, Salmos 37:5 | Antes de decidir, ore, leia a Palavra e peça conselho a uma pessoa madura na fé.
gideao-pede-sinal | Gideão e a direção de Deus | Deus é paciente com quem quer ter certeza da Sua vontade. | Juízes 6:11-16 | Deus vê quem você pode ser = Juízes 6:12 ; Vai nesta tua força = Juízes 6:14 ; Eu serei contigo = Juízes 6:16 | Provérbios 16:9, Romanos 12:2, Provérbios 11:14, Jeremias 29:11 | Escreva as opções e ore por cada uma, pedindo paz para a escolha certa.
seja-feita-a-tua-vontade | Seja feita a tua vontade | Jesus nos ensina a decidir submetendo a nossa vontade à do Pai. | Mateus 26:36-46 | Jesus orou antes de decidir = Mateus 26:39 ; Não seja como eu quero = Mateus 26:39 ; Vigiai e orai = Mateus 26:41 | Lucas 22:42, Salmos 143:10, 1 João 5:14, Filipenses 4:6-7 | Termine sua oração desta semana com: seja feita a Tua vontade.
`,
  },
  {
    slug: "casamento",
    nome: "Casamento",
    icone: "aliancas",
    temas: `
cordao-de-tres-dobras | O cordão de três dobras | Um casamento com Deus no centro é mais forte do que dois sozinhos. | Eclesiastes 4:9-12 | Melhor dois do que um = Eclesiastes 4:9 ; Um levanta o outro = Eclesiastes 4:10 ; Com Deus o cordão não se rompe = Eclesiastes 4:12 | Gênesis 2:24, Mateus 19:6, Efésios 5:33, Colossenses 3:14 | Orem juntos, marido e esposa, pelo menos uma vez nesta semana.
amar-como-cristo | Amar como Cristo amou a igreja | O modelo do casamento é o amor que se entrega. | Efésios 5:21-33 | Sujeitar-se uns aos outros = Efésios 5:21 ; Amar como Cristo amou = Efésios 5:25 ; Os dois serão uma só carne = Efésios 5:31 | 1 Pedro 3:7, Provérbios 31:10-11, 1 Coríntios 7:3, Cantares 8:7 | Faça algo concreto hoje para servir quem você ama, sem esperar nada em troca.
crise-no-casamento | Quando o casamento está em crise | Deus pode trazer cura onde há feridas, se houver humildade e perdão. | Colossenses 3:12-17 | Revesti-vos de misericórdia = Colossenses 3:12 ; Perdoai como o Senhor perdoou = Colossenses 3:13 ; A paz de Cristo seja o árbitro = Colossenses 3:15 | Efésios 4:2-3, Tiago 1:19, Provérbios 15:1, 1 Coríntios 13:7 | Procure aconselhamento pastoral e dê o primeiro passo de paz.
`,
  },
  {
    slug: "filhos",
    nome: "Filhos",
    icone: "pessoas",
    temas: `
ensina-a-crianca | Ensina a criança no caminho | Pais são os primeiros pastores dos filhos. | Deuteronômio 6:4-9 | Amar a Deus de todo coração = Deuteronômio 6:5 ; Ensinar no dia a dia = Deuteronômio 6:7 ; A Palavra em casa = Deuteronômio 6:9 | Provérbios 22:6, Salmos 127:3, Efésios 6:4, 2 Timóteo 3:15 | Leia uma história bíblica com seus filhos esta semana e ore com eles.
oracao-por-filhos | Orar pelos filhos | A oração de pais e mães alcança onde nós não alcançamos. | 1 Samuel 1:9-28 | Ana derramou a alma = 1 Samuel 1:15 ; Deus respondeu = 1 Samuel 1:20 ; Ana entregou o filho ao Senhor = 1 Samuel 1:28 | Jó 1:5, Isaías 54:13, Lamentações 2:19, Atos 16:31 | Escolha um horário fixo para orar por cada filho pelo nome.
filho-afastado | Quando o filho se afasta | O amor do Pai nos ensina a esperar com oração e portas abertas. | Lucas 15:11-24 | O pai deixou o filho ir = Lucas 15:12 ; O pai esperava de longe = Lucas 15:20 ; Este meu filho reviveu = Lucas 15:24 | Isaías 49:25, Jeremias 31:16-17, Provérbios 22:6, Malaquias 4:6 | Continue orando e mande uma mensagem de amor, sem cobrança.
`,
  },
  {
    slug: "estudos",
    nome: "Estudos e jovens",
    icone: "capelo",
    temas: `
ninguem-despreze-tua-mocidade | Ninguém despreze a tua mocidade | Deus usa jovens que são exemplo. | 1 Timóteo 4:12-16 | Seja exemplo = 1 Timóteo 4:12 ; Dedique-se à leitura = 1 Timóteo 4:13 ; Cuide de você e da doutrina = 1 Timóteo 4:16 | Eclesiastes 12:1, Salmos 119:9, 2 Timóteo 2:22, Jeremias 1:7 | Escolha uma área (palavra, atitude, amor, fé ou pureza) para ser exemplo nesta semana.
daniel-na-babilonia | Daniel: firme na faculdade da Babilônia | É possível estudar, crescer e continuar fiel a Deus. | Daniel 1:3-20 | Daniel decidiu no coração = Daniel 1:8 ; Deus deu conhecimento = Daniel 1:17 ; Dez vezes mais sábios = Daniel 1:20 | Provérbios 1:7, Tiago 1:5, Colossenses 3:23, Provérbios 2:6 | Comece seus estudos de cada dia com uma oração pedindo sabedoria.
proposito-de-vida | Qual é o meu propósito? | Deus tem planos de paz e um futuro para você. | Jeremias 29:11-13 | Deus tem planos = Jeremias 29:11 ; Clame e Ele ouvirá = Jeremias 29:12 ; Busque de todo coração = Jeremias 29:13 | Efésios 2:10, Salmos 138:8, Provérbios 19:21, Romanos 12:2 | Converse com um líder da igreja sobre os dons que você percebe em si.
`,
  },
  {
    slug: "espera",
    nome: "Esperando resposta",
    icone: "ampulheta",
    temas: `
os-que-esperam | Os que esperam no Senhor | Esperar em Deus renova as forças. | Isaías 40:27-31 | Deus não se cansa = Isaías 40:28 ; Ele dá força ao cansado = Isaías 40:29 ; Os que esperam renovam as forças = Isaías 40:31 | Salmos 27:14, Lamentações 3:25-26, Habacuque 2:3, Salmos 40:1 | Anote seu pedido e a data, e continue orando até ver a resposta de Deus.
abraao-e-a-promessa | Abraão e a promessa demorada | Deus cumpre o que promete, mesmo quando parece impossível. | Romanos 4:18-21 | Esperança contra a esperança = Romanos 4:18 ; Não duvidou da promessa = Romanos 4:20 ; Deus é poderoso para cumprir = Romanos 4:21 | Gênesis 21:1-2, Hebreus 10:23, Números 23:19, 2 Pedro 3:9 | Escolha uma promessa da Bíblia e leia em voz alta todos os dias.
tempo-de-deus | Tudo tem o seu tempo | Deus faz tudo formoso no seu tempo. | Eclesiastes 3:1-11 | Há tempo para tudo = Eclesiastes 3:1 ; Deus faz tudo formoso = Eclesiastes 3:11 ; Os meus tempos estão nas Tuas mãos = Salmos 31:15 | Gálatas 6:9, Tiago 5:7-8, Salmos 37:7, Isaías 60:22 | Entregue a Deus a pressa e peça paciência para esperar o tempo dEle.
`,
  },
  {
    slug: "cansado",
    nome: "Cansado",
    icone: "vela",
    temas: `
vinde-a-mim | Vinde a mim os cansados | Jesus convida quem está cansado para descansar nEle. | Mateus 11:25-30 | Venha como está = Mateus 11:28 ; Aprenda com Jesus = Mateus 11:29 ; O fardo dEle é leve = Mateus 11:30 | Salmos 23:2-3, Êxodo 33:14, Isaías 40:29, Salmos 62:1 | Separe um tempo de descanso de verdade nesta semana, sem culpa.
marta-e-maria | Marta e Maria | A correria pode nos afastar do que é essencial: estar aos pés de Jesus. | Lucas 10:38-42 | Marta andava distraída = Lucas 10:40 ; Inquieta com muitas coisas = Lucas 10:41 ; Maria escolheu a boa parte = Lucas 10:42 | Salmos 46:10, Marcos 6:31, Salmos 127:2, Isaías 30:15 | Comece o dia com 10 minutos aos pés de Jesus antes de qualquer tarefa.
descanso-do-sabado | O descanso que Deus criou | Até Deus descansou; o descanso é presente, não preguiça. | Gênesis 2:1-3 | Deus terminou a obra = Gênesis 2:2 ; Deus descansou = Gênesis 2:2 ; Deus abençoou o descanso = Gênesis 2:3 | Marcos 2:27, Hebreus 4:9-10, Salmos 4:8, Êxodo 20:8-10 | Planeje um dia da semana com tempo para Deus, família e descanso.
`,
  },
  {
    slug: "tentacao",
    nome: "Tentação ou vício",
    icone: "cadeado",
    temas: `
escape-na-tentacao | Deus dá o escape | Nenhuma tentação é maior do que a força que Deus dá. | 1 Coríntios 10:12-13 | Cuidado com a autoconfiança = 1 Coríntios 10:12 ; Deus é fiel = 1 Coríntios 10:13 ; Ele dá o escape = 1 Coríntios 10:13 | Tiago 4:7, Hebreus 2:18, Mateus 26:41, Gálatas 5:16 | Identifique a situação que leva você a cair e decida antes qual será o seu escape.
jesus-no-deserto | Jesus vence no deserto | Jesus venceu a tentação com a Palavra, e nós também podemos. | Mateus 4:1-11 | Nem só de pão = Mateus 4:4 ; Não tentarás o Senhor = Mateus 4:7 ; Só a Deus servirás = Mateus 4:10 | Salmos 119:11, Efésios 6:17, Hebreus 4:15, 1 João 4:4 | Decore um versículo para usar quando a tentação vier.
livres-de-verdade | Livres de verdade | O Filho liberta de verdade de toda prisão. | João 8:31-36 | A verdade liberta = João 8:32 ; Quem peca é escravo = João 8:34 ; O Filho liberta de verdade = João 8:36 | Gálatas 5:1, Romanos 6:14, 2 Coríntios 3:17, Lucas 4:18 | Procure ajuda: um pastor, um líder ou um grupo de apoio. Ninguém vence sozinho.
`,
  },
  {
    slug: "evangelizar",
    nome: "Falar de Jesus",
    icone: "balao",
    temas: `
ide-por-todo-o-mundo | Ide por todo o mundo | Todo cristão é enviado para anunciar o Evangelho. | Marcos 16:15-20 | Ide e pregai = Marcos 16:15 ; Sinais seguirão os que creem = Marcos 16:17 ; O Senhor cooperava = Marcos 16:20 | Mateus 28:19-20, Atos 1:8, Romanos 10:14, Romanos 1:16 | Escreva o nome de três pessoas e ore por elas todos os dias.
a-mulher-samaritana | A mulher samaritana | Uma conversa com Jesus transformou uma vida e uma cidade. | João 4:7-29 | Jesus puxou conversa = João 4:7 ; A água viva = João 4:14 ; Vinde ver = João 4:29 | 1 Pedro 3:15, Colossenses 4:5-6, Atos 4:20, João 1:46 | Convide alguém para o culto ou para um café e conte o que Jesus fez por você.
meu-testemunho | O poder do testemunho | Contar o que Deus fez é uma das formas mais fortes de evangelizar. | Marcos 5:18-20 | Vai para a tua casa = Marcos 5:19 ; Conta o que o Senhor fez = Marcos 5:19 ; Todos se maravilharam = Marcos 5:20 | Apocalipse 12:11, Salmos 66:16, Atos 22:15, Salmos 107:2 | Escreva seu testemunho em poucas linhas: antes, o encontro com Jesus e depois.
`,
  },
  {
    slug: "chamado",
    nome: "Chamado e ministério",
    icone: "coroa",
    temas: `
eis-me-aqui | Eis-me aqui, envia-me | O chamado nasce de um encontro com a santidade de Deus. | Isaías 6:1-8 | Isaías viu o Senhor = Isaías 6:1 ; Ai de mim = Isaías 6:5 ; Eis-me aqui = Isaías 6:8 | Romanos 12:1, Jeremias 1:5, João 15:16, 2 Timóteo 1:9 | Diga a Deus em oração: eis-me aqui. E pergunte onde servir na igreja.
dons-para-servir | Cada um recebeu um dom | Deus deu dons a todos para servirem uns aos outros. | 1 Pedro 4:7-11 | Cada um recebeu um dom = 1 Pedro 4:10 ; Sirvam uns aos outros = 1 Pedro 4:10 ; Para que Deus seja glorificado = 1 Pedro 4:11 | Romanos 12:6-8, 1 Coríntios 12:7, Efésios 4:11-12, Mateus 25:21 | Ofereça-se para servir em um ministério da igreja neste mês.
moises-e-as-desculpas | Moisés e as desculpas | Deus não chama os capacitados; Ele capacita os chamados. | Êxodo 3:10-14 ; Êxodo 4:10-12 | Quem sou eu? = Êxodo 3:11 ; Eu serei contigo = Êxodo 3:12 ; Eu estarei com a tua boca = Êxodo 4:12 | 2 Coríntios 3:5, Filipenses 4:13, Zacarias 4:6, 1 Coríntios 1:27 | Liste suas desculpas e responda cada uma com uma promessa de Deus.
`,
  },
  {
    slug: "vitoria",
    nome: "Vitória e conquista",
    icone: "trofeu",
    temas: `
ebenezer | Até aqui nos ajudou o Senhor | Toda vitória é ocasião de erguer um memorial a Deus. | 1 Samuel 7:7-12 | O povo clamou = 1 Samuel 7:8 ; Deus trovejou = 1 Samuel 7:10 ; Até aqui nos ajudou o Senhor = 1 Samuel 7:12 | Salmos 118:15, 1 Coríntios 15:57, Salmos 126:3, Deuteronômio 20:4 | Registre sua vitória: escreva a data e o que Deus fez, para lembrar sempre.
mais-que-vencedores | Mais que vencedores | Nada pode nos separar do amor de Deus em Cristo. | Romanos 8:31-39 | Se Deus é por nós = Romanos 8:31 ; Somos mais que vencedores = Romanos 8:37 ; Nada nos separa = Romanos 8:39 | 1 João 5:4, 2 Coríntios 2:14, Josué 1:9, Filipenses 4:13 | Agradeça a Deus pela vitória e compartilhe o testemunho com a igreja.
humildade-na-vitoria | Humildade depois da vitória | A vitória é de Deus; a glória também. | 2 Crônicas 20:20-28 | Crede no Senhor = 2 Crônicas 20:20 ; O louvor foi na frente = 2 Crônicas 20:22 ; Voltaram louvando = 2 Crônicas 20:27 | Salmos 115:1, Tiago 4:10, Provérbios 16:18, 1 Pedro 5:6 | Diga a quem perguntar: foi Deus quem fez.
`,
  },
  {
    slug: "oracao",
    nome: "Vida de oração",
    icone: "biblia",
    temas: `
senhor-ensina-nos-a-orar | Senhor, ensina-nos a orar | Jesus deixou um modelo simples e profundo de oração. | Mateus 6:5-13 | Ore em secreto = Mateus 6:6 ; Pai nosso = Mateus 6:9 ; O pão de cada dia = Mateus 6:11 | Lucas 11:1, Filipenses 4:6, Jeremias 33:3, Tiago 5:16 | Ore o Pai Nosso devagar, frase por frase, todos os dias desta semana.
pedir-buscar-bater | Pedi, buscai, batei | Deus é um Pai que gosta de dar boas coisas aos filhos. | Mateus 7:7-11 | Pedi e dar-se-vos-á = Mateus 7:7 ; Quem busca encontra = Mateus 7:8 ; Quanto mais o Pai = Mateus 7:11 | Lucas 18:1, 1 João 5:14-15, João 14:13-14, Hebreus 4:16 | Faça uma lista de oração e marque cada resposta que vier.
cheios-do-espirito | Cheios do Espírito Santo | A igreja que ora é cheia do poder de Deus. | Atos 4:23-31 | Unânimes levantaram a voz = Atos 4:24 ; Concede ousadia = Atos 4:29 ; Todos ficaram cheios do Espírito = Atos 4:31 | Atos 1:8, Atos 2:4, Efésios 5:18, Lucas 11:13 | Participe de um culto de oração da igreja nesta semana.
`,
  },
  {
    slug: "injustica",
    nome: "Injustiça",
    icone: "estrela",
    temas: `
deus-justo-juiz | Deus é o justo juiz | Quem sofre injustiça pode entregar sua causa a Deus. | Salmos 37:1-11 | Não te indignes = Salmos 37:1 ; Entrega o teu caminho = Salmos 37:5 ; Ele fará sobressair a tua justiça = Salmos 37:6 | Romanos 12:19, 1 Pedro 2:23, Isaías 54:17, Salmos 9:9 | Entregue sua causa a Deus e faça o que é certo, mesmo sem reconhecimento.
a-viuva-persistente | A viúva que não desistiu | Deus fará justiça aos que clamam a Ele dia e noite. | Lucas 18:1-8 | Orar sempre e não desfalecer = Lucas 18:1 ; Ela insistia = Lucas 18:3 ; Deus fará justiça depressa = Lucas 18:7-8 | Miqueias 6:8, Isaías 1:17, Provérbios 31:8-9, Salmos 146:7 | Continue orando pela sua causa e busque os meios certos com paciência.
nabote-e-a-vinha | Quando os poderosos erram | Deus vê o que é feito escondido e não deixa o mal sem resposta. | 1 Reis 21:1-19 | Nabote foi fiel à herança = 1 Reis 21:3 ; A trama contra o justo = 1 Reis 21:13 ; Deus mandou Elias falar = 1 Reis 21:17-19 | Eclesiastes 5:8, Salmos 10:14, Provérbios 21:15, Gálatas 6:7 | Ore pelas autoridades da sua cidade e por justiça para quem não tem voz.
`,
  },
  {
    slug: "saudade-de-deus",
    nome: "Longe de Deus",
    icone: "igreja",
    temas: `
voltar-ao-primeiro-amor | Voltar ao primeiro amor | Jesus chama de volta quem esfriou. | Apocalipse 2:1-7 | Conheço as tuas obras = Apocalipse 2:2 ; Deixaste o primeiro amor = Apocalipse 2:4 ; Lembra-te e volta = Apocalipse 2:5 | Tiago 4:8, Oseias 6:1, Jeremias 29:13, Salmos 63:1 | Retome um hábito simples: leitura bíblica de manhã e oração à noite.
como-a-corca | Como a corça anseia | A alma tem sede de Deus e só Ele satisfaz. | Salmos 42:1-5 | A alma tem sede = Salmos 42:1 ; Quando irei? = Salmos 42:2 ; Espera em Deus = Salmos 42:5 | Salmos 63:1-3, João 7:37, Isaías 55:1-3, Mateus 5:6 | Separe um tempo sozinho com Deus, só para estar com Ele.
achegai-vos-a-deus | Chegai-vos a Deus | Quando damos um passo, Deus vem ao nosso encontro. | Tiago 4:6-10 | Deus dá graça aos humildes = Tiago 4:6 ; Chegai-vos a Deus = Tiago 4:8 ; Ele vos exaltará = Tiago 4:10 | Hebreus 10:22, Lucas 15:20, Zacarias 1:3, Salmos 145:18 | Volte a frequentar os cultos e procure um líder para caminhar com você.
`,
  },
];

function lerTemas(s: Situacao): TemaEsboco[] {
  return s.temas
    .trim()
    .split("\n")
    .filter((l) => l.trim())
    .map((linha) => {
      const c = linha.split("|").map((x) => x.trim());
      if (c.length !== 7) throw new Error(`Tema com ${c.length} campos em ${s.slug}: ${linha.slice(0, 60)}`);
      const [slug, titulo, ideia, base, pontos, recomendados, aplicacao] = c;
      return {
        slug,
        titulo,
        ideia,
        base,
        pontos: pontos.split(";").map((p) => {
          const [t, ref] = p.split("=").map((x) => x.trim());
          return { titulo: t, ref };
        }),
        recomendados: recomendados.split(",").map((r) => r.trim()),
        aplicacao,
        situacao: s.slug,
      };
    });
}

export const SITUACOES_ESBOCO = SITUACOES.map((s) => ({ slug: s.slug, nome: s.nome, icone: s.icone, temas: lerTemas(s) }));
export const temaEsboco = (slug: string) => SITUACOES_ESBOCO.flatMap((s) => s.temas).find((t) => t.slug === slug);

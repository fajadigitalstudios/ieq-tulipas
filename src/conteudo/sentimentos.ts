/**
 * Devocional "Como você está hoje?": a pessoa diz o que sente e em que área da vida,
 * e recebe um devocional completo (frase, passagem, reflexão e oração detalhada) para aquele momento.
 * Conteúdo de exemplo, aguardando validação da igreja.
 */

export type Sentimento = {
  slug: string;
  nome: string;
  emoji: string;
  titulo: string;
  passagem: string;
  chave: string;
  pensamento: string;
  reflexao: string;
  pergunta: string;
  /** Partes da oração, na voz de quem ora. */
  reconheco: string;
  peco: string;
  promessa: string;
  entrego: string;
};

export const SENTIMENTOS: Sentimento[] = [
  {
    slug: "ansioso",
    nome: "Ansioso",
    emoji: "😟",
    titulo: "Lance sobre Ele a sua ansiedade",
    passagem: "Filipenses 4:4-9",
    chave: "Filipenses 4:6",
    pensamento: "A ansiedade diminui quando a oração aumenta. Troque cada preocupação por um pedido.",
    reflexao:
      "Paulo escreveu sobre paz estando preso. Ele não negou os problemas, mas ensinou um caminho: em vez de ficar remoendo, apresente tudo a Deus em oração, com ação de graças. A promessa não é que tudo vai se resolver na hora, mas que a paz de Deus, que vai além do que a gente entende, vai guardar o seu coração e a sua mente. Depois, Paulo ensina a escolher no que pensar: no que é verdadeiro, justo, puro e de boa fama. A ansiedade se alimenta de cenários que ainda não aconteceram. A fé se alimenta do que Deus já prometeu.",
    pergunta: "Quais são as três preocupações que mais pesam hoje? Transforme cada uma num pedido a Deus.",
    reconheco: "Senhor, o meu coração está acelerado e a minha mente não para. Tenho pensado no pior e me sinto sem controle.",
    peco: "Eu Te apresento cada preocupação agora. Toma conta do que eu não consigo resolver. Acalma os meus pensamentos, regula o meu sono e me ajuda a viver um dia de cada vez.",
    promessa: "Tu prometeste que a Tua paz, que excede todo entendimento, guardaria o meu coração e a minha mente em Cristo Jesus. Eu recebo essa paz agora.",
    entrego: "Entrego o amanhã nas Tuas mãos. Escolho pensar no que é verdadeiro e confiar que Tu estás no controle.",
  },
  {
    slug: "triste",
    nome: "Triste",
    emoji: "😢",
    titulo: "Perto dos que têm o coração quebrado",
    passagem: "Salmos 34:15-22",
    chave: "Salmos 34:18",
    pensamento: "Deus não se afasta de quem chora. É justamente aí que Ele chega mais perto.",
    reflexao:
      "Davi escreveu esse salmo depois de passar por um dos momentos mais humilhantes da sua vida. E ele declara: perto está o Senhor dos que têm o coração quebrantado. A tristeza não é falta de fé. Jesus chorou. O que a fé faz é colocar Deus dentro da tristeza. Você não precisa fingir que está bem para orar. Pode chegar como está. Muitas são as aflições do justo, mas o Senhor o livra de todas. A tristeza de hoje não é o fim da sua história.",
    pergunta: "O que tem deixado o seu coração pesado? Você já contou isso a Deus com sinceridade?",
    reconheco: "Senhor, estou triste. Às vezes nem sei explicar o porquê. O meu coração está pesado e eu me sinto cansado de chorar.",
    peco: "Chega perto de mim. Consola o meu coração como só Tu sabes. Coloca pessoas certas do meu lado e devolve a alegria da minha salvação.",
    promessa: "Tu prometeste estar perto dos que têm o coração quebrado e salvar os de espírito abatido. Eu creio que Tu estás aqui agora.",
    entrego: "Entrego as minhas lágrimas a Ti. Tu as guardas e um dia as enxugarás para sempre.",
  },
  {
    slug: "grato",
    nome: "Grato",
    emoji: "🙏",
    titulo: "Bendize, ó minha alma",
    passagem: "Salmos 103:1-13",
    chave: "Salmos 103:2",
    pensamento: "Gratidão é a memória do coração. Quem lembra do que Deus fez, adora melhor.",
    reflexao:
      "Davi conversa com a própria alma: bendize ao Senhor e não te esqueças de nenhum dos Seus benefícios. E faz a lista: Ele perdoa, sara, redime, coroa de bondade e farta de bens. Hoje você está com o coração grato, e isso é precioso. Aproveite para registrar o que Deus fez, porque em dias difíceis essa lista vai lembrar você de que Ele é fiel. Gratidão também se espalha: conte para alguém o que Deus fez por você.",
    pergunta: "Quais são cinco coisas que Deus fez por você que você não quer esquecer?",
    reconheco: "Senhor, hoje o meu coração transborda de gratidão. Eu vejo a Tua mão na minha vida.",
    peco: "Que eu nunca me esqueça dos Teus benefícios. Usa a minha gratidão para encorajar alguém que está passando por um dia difícil.",
    promessa: "Tu és misericordioso e piedoso, tardio em irar-Te e grande em benignidade. Como um pai se compadece dos filhos, assim Tu Te compadeces de mim.",
    entrego: "Entrego a Ti o louvor que é Teu. Tudo o que tenho vem das Tuas mãos.",
  },
  {
    slug: "cansado",
    nome: "Cansado",
    emoji: "😮‍💨",
    titulo: "Vinde a mim e eu vos aliviarei",
    passagem: "Mateus 11:25-30",
    chave: "Mateus 11:28",
    pensamento: "Jesus não pede que você chegue forte. Ele chama justamente quem está cansado.",
    reflexao:
      "O convite de Jesus é para os cansados e sobrecarregados. Ele não diz: esforce-se mais. Diz: venha a mim. O jugo era a peça que unia dois bois para dividir o peso. Jesus oferece o jugo dEle: caminhar junto, aprendendo com quem é manso e humilde. Talvez você esteja carregando pesos que não são seus, ou fazendo tudo sozinho. Descanso não é só dormir mais, é entregar o controle. Hoje, aceite o convite: pare, respire, e deixe Jesus carregar com você.",
    pergunta: "Que peso você está carregando sozinho e precisa dividir com Jesus?",
    reconheco: "Senhor Jesus, estou cansado. O corpo pede descanso e a alma também. Tenho carregado mais do que consigo.",
    peco: "Eu aceito o Teu convite. Alivia o meu peso, renova as minhas forças e me ensina a descansar em Ti. Mostra o que eu preciso largar e o que posso dividir com outras pessoas.",
    promessa: "Tu disseste: vinde a mim, todos os que estais cansados, e eu vos aliviarei. O Teu jugo é suave e o Teu fardo é leve.",
    entrego: "Entrego o meu cansaço e as minhas tarefas. Que eu encontre descanso para a minha alma hoje.",
  },
  {
    slug: "com-medo",
    nome: "Com medo",
    emoji: "😨",
    titulo: "Não temas, porque eu sou contigo",
    passagem: "Isaías 41:8-13",
    chave: "Isaías 41:10",
    pensamento: "Coragem não é a falta de medo, é saber quem está segurando a sua mão.",
    reflexao:
      "Deus falou a um povo assustado: não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus. E fez três promessas: eu te fortaleço, eu te ajudo, eu te sustento com a destra da minha justiça. Depois disse: eu, o Senhor teu Deus, te tomo pela tua mão direita. O medo diz que você está sozinho. A Palavra diz que Deus está segurando a sua mão. O que você teme hoje não é maior do que Aquele que está com você.",
    pergunta: "Qual é o seu maior medo agora? O que muda saber que Deus está segurando a sua mão?",
    reconheco: "Senhor, estou com medo. O meu coração dispara e eu imagino o pior. Me sinto pequeno diante do que está acontecendo.",
    peco: "Segura a minha mão. Fortalece-me, ajuda-me e sustenta-me. Expulsa o medo com o Teu amor e me dá coragem para dar o próximo passo.",
    promessa: "Tu disseste: não temas, eu sou contigo; eu te fortaleço, te ajudo e te sustento com a minha destra fiel.",
    entrego: "Entrego os meus medos a Ti. Onde eu for hoje, sei que Tu vais comigo.",
  },
  {
    slug: "sozinho",
    nome: "Sozinho",
    emoji: "🫂",
    titulo: "Nunca te deixarei",
    passagem: "Salmos 139:1-12",
    chave: "Salmos 139:7",
    pensamento: "Não existe lugar onde Deus não esteja. Nem a solidão consegue esconder você dEle.",
    reflexao:
      "Davi descobriu que não há lugar onde Deus não esteja: se subo ao céu, Tu aí estás; se faço a minha cama no mais profundo, lá estás também. Até as trevas não são escuras para Ele. A solidão é real e dói, mas você nunca está sozinho de verdade. Deus conhece quando você se senta e quando se levanta, entende os seus pensamentos de longe. E Ele também usa a igreja como família: ninguém foi feito para caminhar só.",
    pergunta: "Quem você pode procurar esta semana para não caminhar sozinho? Que tal um grupo da igreja?",
    reconheco: "Senhor, eu me sinto sozinho. Às vezes parece que ninguém me entende ou se importa.",
    peco: "Faz-me sentir a Tua presença. E coloca pessoas na minha vida: amigos verdadeiros, uma família na fé, alguém com quem eu possa conversar.",
    promessa: "Tu prometeste: nunca te deixarei, nem te desampararei. Não há lugar para onde eu possa fugir da Tua presença.",
    entrego: "Entrego a minha solidão a Ti. Abre o meu coração para receber e também para cuidar de alguém.",
  },
  {
    slug: "alegre",
    nome: "Alegre",
    emoji: "😊",
    titulo: "A alegria do Senhor é a vossa força",
    passagem: "Salmos 16:5-11",
    chave: "Salmos 16:11",
    pensamento: "Na presença de Deus há plenitude de alegria. Aproveite e compartilhe.",
    reflexao:
      "Davi disse: na Tua presença há fartura de alegrias; à Tua direita, delícias perpetuamente. A alegria cristã tem raiz: ela vem de Deus, não só das circunstâncias. Hoje você está alegre: agradeça, celebre e espalhe. A alegria é contagiosa e pode ser a resposta de oração de alguém que está triste. E guarde este momento: ele vai lembrar você, em dias nublados, de que Deus é bom.",
    pergunta: "Com quem você pode dividir essa alegria hoje?",
    reconheco: "Senhor, hoje o meu coração está alegre. Obrigado por este dia bom.",
    peco: "Que a minha alegria venha de Ti e não só das coisas boas. Usa a minha alegria para levantar quem está triste perto de mim.",
    promessa: "Tu me farás ver a vereda da vida. Na Tua presença há plenitude de alegria.",
    entrego: "Entrego este dia de alegria como louvor a Ti.",
  },
  {
    slug: "confuso",
    nome: "Confuso",
    emoji: "😕",
    titulo: "Ele endireitará as tuas veredas",
    passagem: "Provérbios 3:1-8",
    chave: "Provérbios 3:5",
    pensamento: "Quando você não sabe o caminho, conheça melhor o Guia.",
    reflexao:
      "Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-O em todos os teus caminhos, e Ele endireitará as tuas veredas. A confusão nasce quando tentamos entender tudo antes de confiar. Deus nem sempre mostra o mapa inteiro, mas mostra o próximo passo. Leia a Palavra, ore, peça conselho a pessoas maduras e dê o passo que está claro. O resto Ele vai iluminando.",
    pergunta: "Qual é o próximo passo que está claro, mesmo sem entender tudo?",
    reconheco: "Senhor, estou confuso. São muitas vozes, muitas opções, e eu não sei o que fazer.",
    peco: "Clareia a minha mente. Fala comigo pela Tua Palavra e por pessoas sábias. Mostra o próximo passo e me dá paz para dá-lo.",
    promessa: "Tu prometeste endireitar as minhas veredas quando eu Te reconhecer em todos os meus caminhos.",
    entrego: "Entrego as minhas dúvidas a Ti. Não vou me apoiar só no meu entendimento.",
  },
  {
    slug: "precisando-de-perdao",
    nome: "Precisando de perdão",
    emoji: "💔",
    titulo: "Fiel e justo para perdoar",
    passagem: "Salmos 51:1-12",
    chave: "1 João 1:9",
    pensamento: "Não existe pecado maior que a graça de Deus. Volte para casa.",
    reflexao:
      "Davi escreveu o Salmo 51 depois de um pecado grave. Ele não deu desculpas: lava-me, purifica-me, cria em mim um coração puro. E João garante: se confessarmos os nossos pecados, Ele é fiel e justo para nos perdoar e nos purificar de toda injustiça. A culpa quer que você se esconda de Deus. O Espírito Santo convida você a correr para Ele. O perdão não depende do tamanho do erro, depende do sangue de Jesus.",
    pergunta: "O que você precisa confessar a Deus hoje, com sinceridade?",
    reconheco: "Senhor, eu errei. Sei o que fiz e me arrependo. Tenho me sentido longe de Ti e envergonhado.",
    peco: "Tem misericórdia de mim. Lava-me e purifica-me. Cria em mim um coração puro e renova um espírito reto dentro de mim. Me ajuda a reparar o que for possível.",
    promessa: "Tu prometeste que, se eu confessar, és fiel e justo para me perdoar e me purificar de toda injustiça. Pelo sangue de Jesus, eu estou perdoado.",
    entrego: "Entrego a minha culpa na cruz. Restitui-me a alegria da salvação.",
  },
  {
    slug: "buscando-direcao",
    nome: "Buscando direção",
    emoji: "🧭",
    titulo: "Eu te instruirei no caminho",
    passagem: "Salmos 32:8-11",
    chave: "Salmos 32:8",
    pensamento: "Deus não só abre portas: Ele caminha com você e mostra para onde ir.",
    reflexao:
      "Deus promete: instruir-te-ei e ensinar-te-ei o caminho que deves seguir; guiar-te-ei com os meus olhos. Decisões importantes pedem oração, a Palavra, conselho e paciência. Deus fala de muitas formas: pela Bíblia, pela paz no coração, por pessoas maduras e pelas circunstâncias. Não tenha pressa nem medo. Quem busca a vontade de Deus com sinceridade não fica sem resposta.",
    pergunta: "Que decisão você precisa tomar? Com quem de confiança você pode conversar sobre ela?",
    reconheco: "Senhor, tenho uma decisão importante pela frente e não quero errar o caminho.",
    peco: "Instrui-me e ensina-me o caminho. Fecha as portas erradas e abre as certas. Dá-me paz quando for a Tua vontade e inquietação quando não for.",
    promessa: "Tu prometeste me instruir, me ensinar o caminho e me guiar com os Teus olhos.",
    entrego: "Entrego esta decisão a Ti. Seja feita a Tua vontade, não a minha.",
  },
  {
    slug: "doente",
    nome: "Doente",
    emoji: "🤒",
    titulo: "Pelas Suas feridas fomos sarados",
    passagem: "Tiago 5:13-16",
    chave: "Isaías 53:5",
    pensamento: "Jesus Cura. Ele continua estendendo a mão a quem sofre.",
    reflexao:
      "Jesus Cura é uma das verdades do Evangelho Quadrangular. Isaías profetizou que pelas Suas feridas fomos sarados. Tiago ensina: está alguém doente? Chame os presbíteros da igreja para orarem por ele, e a oração da fé salvará o doente. Deus cura de muitas formas: de forma sobrenatural, pelos médicos e remédios, e às vezes dando força para atravessar a dor. Em qualquer caso, Ele não abandona você. Ore com fé e peça oração aos irmãos.",
    pergunta: "Você já pediu para os pastores e irmãos da igreja orarem por você?",
    reconheco: "Senhor, o meu corpo está doente e eu me sinto fraco. Às vezes tenho medo do que pode acontecer.",
    peco: "Estende a Tua mão e cura-me. Abençoa os médicos e os tratamentos. Tira a dor, renova as minhas forças e guarda o meu coração em paz.",
    promessa: "Tu levaste as nossas enfermidades e pelas Tuas feridas fomos sarados. Tu és o Senhor que me sara.",
    entrego: "Entrego a minha saúde nas Tuas mãos e confio no Teu cuidado.",
  },
  {
    slug: "com-raiva",
    nome: "Com raiva",
    emoji: "😠",
    titulo: "Irai-vos e não pequeis",
    passagem: "Efésios 4:25-32",
    chave: "Efésios 4:26",
    pensamento: "A raiva é um sinal, não uma direção. Leve-a a Deus antes de agir.",
    reflexao:
      "Paulo não diz que sentir raiva é pecado: irai-vos e não pequeis; não se ponha o sol sobre a vossa ira. O problema é o que fazemos com ela. A raiva guardada vira amargura e dá lugar ao diabo. Paulo propõe outro caminho: sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como Deus vos perdoou em Cristo. Antes de responder, ore. Antes de falar, respire. Perdoar não é dizer que não doeu, é entregar a causa a Deus.",
    pergunta: "O que despertou essa raiva? O que você precisa entregar a Deus antes de agir?",
    reconheco: "Senhor, estou com raiva. Me senti injustiçado e tenho vontade de responder no mesmo tom.",
    peco: "Acalma o meu coração. Guarda a minha boca. Dá-me sabedoria para tratar a situação do jeito certo e força para perdoar como Tu me perdoaste.",
    promessa: "Tu és o justo juiz. A vingança pertence a Ti, e Tu cuidas da minha causa.",
    entrego: "Entrego a minha raiva e a pessoa envolvida a Ti. Não quero que a amargura cresça em mim.",
  },
];

export const AREAS = [
  { slug: "familia", nome: "Família", frase: "Cuida da minha família: da minha casa, dos meus pais, filhos e de quem eu amo." },
  { slug: "trabalho", nome: "Trabalho", frase: "Abençoa o meu trabalho e os meus estudos. Dá-me sabedoria, provisão e um bom testemunho." },
  { slug: "saude", nome: "Saúde", frase: "Cuida da minha saúde e da saúde de quem eu amo. Renova as minhas forças." },
  { slug: "fe", nome: "Fé", frase: "Aumenta a minha fé. Quero Te conhecer mais e andar perto de Ti." },
  { slug: "financas", nome: "Finanças", frase: "Supre as minhas necessidades. Dá-me sabedoria para administrar o que tenho e abre portas de provisão." },
  { slug: "relacionamentos", nome: "Relacionamentos", frase: "Restaura e abençoa os meus relacionamentos. Ensina-me a amar, perdoar e ser perdoado." },
] as const;

export const sentimentoPorSlug = (slug: string) => SENTIMENTOS.find((s) => s.slug === slug);
export const areaPorSlug = (slug: string | undefined) => AREAS.find((a) => a.slug === slug);

/** Oração detalhada: adoração, sinceridade, pedido, área da vida, promessa e entrega. */
export function oracaoDoSentimento(s: Sentimento, area?: (typeof AREAS)[number]) {
  return [
    "**Adoração.** Pai querido, Tu és bom, Tu és fiel e Tu me conheces por inteiro. Eu Te adoro.",
    `**Com sinceridade.** ${s.reconheco}`,
    `**Hoje eu peço.** ${s.peco}`,
    area ? `**Na área de ${area.nome.toLowerCase()}.** ${area.frase}` : "",
    `**Tua promessa.** ${s.promessa}`,
    `**Entrego.** ${s.entrego} Em nome de Jesus, amém.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

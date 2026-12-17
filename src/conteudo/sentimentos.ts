import type { NomeIcone, Tom } from "@/components/icone";

/**
 * Devocional "Como você está hoje?": a pessoa diz o que sente e em que área da vida,
 * e recebe um devocional completo (frase, passagem, reflexão e oração detalhada) para aquele momento.
 * Conteúdo de exemplo, aguardando validação da igreja.
 */

export type Sentimento = {
  slug: string;
  nome: string;
  icone: NomeIcone;
  tom: Tom;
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
    icone: "ondas",
    tom: "azul",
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
    icone: "lua",
    tom: "roxo",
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
    icone: "maos",
    tom: "amarelo",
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
    icone: "ampulheta",
    tom: "azul",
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
    icone: "pomba",
    tom: "azul",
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
    icone: "pessoas",
    tom: "roxo",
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
    icone: "sorriso",
    tom: "amarelo",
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
    icone: "lampada",
    tom: "amarelo",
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
    icone: "cruz",
    tom: "vermelho",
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
    icone: "bussola",
    tom: "azul",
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
    icone: "coracao",
    tom: "vermelho",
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
    icone: "chama",
    tom: "vermelho",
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
  {
    slug: "desanimado",
    nome: "Desanimado",
    icone: "recomecar",
    tom: "azul",
    titulo: "Não desista: a obra ainda não terminou",
    passagem: "Gálatas 6:7-10",
    chave: "Gálatas 6:9",
    pensamento: "Desânimo não é o fim da estrada. Muitas vezes é ali que Deus renova as forças.",
    reflexao:
      "Paulo escreve para pessoas cansadas de fazer o bem sem ver resultado. E ele não diz que o cansaço é mentira, mas lembra uma lei de Deus: quem planta colhe, no tempo certo. A colheita não vem no dia da semente. Entre plantar e colher existe um tempo de espera em que parece que nada acontece. É justamente nesse meio que o desânimo aparece. Não pare de plantar. O que você faz para Deus não se perde, e o tempo dEle chega.",
    pergunta: "Em que área você está pensando em desistir? O que Deus está te pedindo para continuar plantando?",
    reconheco: "Senhor, estou desanimado. Tenho me esforçado e não vejo resultado. Às vezes dá vontade de parar.",
    peco: "Renova o meu ânimo. Coloca de novo um sonho no meu coração e me dá força para continuar fazendo o bem, mesmo quando ninguém vê.",
    promessa: "Tu prometeste que, no tempo certo, quem não desiste vai colher. Eu creio que a minha semente não está perdida.",
    entrego: "Entrego o meu cansaço e o tempo da colheita nas Tuas mãos. Eu continuo, porque Tu estás comigo.",
  },
  {
    slug: "sobrecarregado",
    nome: "Sobrecarregado",
    icone: "caixa",
    tom: "roxo",
    titulo: "Você não precisa carregar tudo",
    passagem: "Mateus 11:25-30",
    chave: "Mateus 11:28",
    pensamento: "Jesus não acrescenta peso na sua vida. Ele troca o fardo pesado pelo jugo suave.",
    reflexao:
      "Jesus olha para pessoas cansadas e sobrecarregadas e faz um convite simples: vinde a mim. Ele não pede que você resolva tudo antes de chegar. O jugo era a peça de madeira que unia dois bois para dividir o peso. Jesus está dizendo: caminhe junto comigo, e Eu levo a parte mais pesada. Muitas cargas que carregamos não foram Deus quem colocou: cobranças, comparações, o medo de decepcionar. Hoje é dia de devolver o que não é seu e descansar no que é dEle.",
    pergunta: "Quais pesos você está carregando que Deus nunca pediu que você carregasse sozinho?",
    reconheco: "Senhor, estou sobrecarregado. São muitas responsabilidades, muitas pessoas dependendo de mim, e eu sinto que não dou conta.",
    peco: "Ensina-me a dividir o peso contigo. Mostra o que eu posso deixar, o que posso pedir ajuda e o que é prioridade hoje. Dá-me descanso de verdade.",
    promessa: "Tu prometeste alívio para os cansados e sobrecarregados. O Teu jugo é suave e o Teu fardo é leve.",
    entrego: "Entrego agora a lista inteira nas Tuas mãos. Faço hoje o que Tu me deres para fazer, e descanso no resto.",
  },
  {
    slug: "esperancoso",
    nome: "Esperançoso",
    icone: "brilho",
    tom: "amarelo",
    titulo: "Esperança que não decepciona",
    passagem: "Romanos 5:1-5",
    chave: "Romanos 5:5",
    pensamento: "A esperança cristã não é achar que vai dar certo. É saber em quem você confia.",
    reflexao:
      "Paulo mostra um caminho surpreendente: a tribulação produz perseverança, a perseverança produz experiência, e a experiência produz esperança. A esperança que nasce de Deus foi testada e ficou de pé. Por isso ela não decepciona: o amor de Deus já foi derramado no coração pelo Espírito Santo. Se hoje você está esperançoso, alimente isso com a Palavra e com oração. E use essa esperança para animar alguém que está cansado de esperar.",
    pergunta: "O que você está esperando de Deus? Quem você pode animar hoje com a esperança que recebeu?",
    reconheco: "Senhor, o meu coração está cheio de esperança. Eu vejo a Tua mão agindo e creio que coisas boas estão a caminho.",
    peco: "Guarda essa esperança em mim. Que ela não dependa das circunstâncias, mas de quem Tu és. Usa a minha vida para animar outras pessoas.",
    promessa: "Tu prometeste que a esperança em Ti não decepciona, porque o Teu amor foi derramado no meu coração.",
    entrego: "Entrego os meus sonhos e o tempo de cada um nas Tuas mãos. Eu espero em Ti com alegria.",
  },
  {
    slug: "em-luto",
    nome: "Em luto",
    icone: "vela",
    tom: "escuro",
    titulo: "Deus perto de quem perdeu alguém",
    passagem: "João 11:17-27",
    chave: "João 11:25",
    pensamento: "O luto é o preço do amor. E Jesus chora junto, antes de dizer qualquer palavra.",
    reflexao:
      "Quando Lázaro morreu, Marta foi encontrar Jesus com a dor e a pergunta: se o Senhor estivesse aqui, meu irmão não teria morrido. Jesus não brigou com a dor dela. Ele ouviu, chorou junto e trouxe uma verdade maior: Eu sou a ressurreição e a vida. A fé não apaga a saudade, mas coloca esperança dentro dela. Você não precisa ter pressa para ficar bem. Pode chorar, pode lembrar, pode perguntar. Deus fica do seu lado em cada fase desse caminho.",
    pergunta: "Que lembrança você quer agradecer a Deus hoje? Quem pode caminhar com você neste tempo?",
    reconheco: "Senhor, perdi alguém que eu amo. Dói, sinto saudade e às vezes não sei como seguir.",
    peco: "Consola o meu coração como só Tu sabes. Dá-me forças para cada dia, pessoas certas ao meu lado e paz para as noites difíceis.",
    promessa: "Tu és a ressurreição e a vida, e prometeste enxugar toda lágrima. A morte não tem a última palavra.",
    entrego: "Entrego a minha saudade e as minhas perguntas nas Tuas mãos. Descanso no Teu amor, que é mais forte que a morte.",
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
export function oracaoDoSentimento(s: Sentimento, area?: (typeof AREAS)[number], hoje?: { referencia: string; palavra: string }) {
  return [
    "**Adoração.** Pai querido, Tu és bom, Tu és fiel e Tu me conheces por inteiro. Eu Te adoro.",
    `**Com sinceridade.** ${s.reconheco}`,
    `**Hoje eu peço.** ${s.peco}`,
    area ? `**Na área de ${area.nome.toLowerCase()}.** ${area.frase}` : "",
    `**Tua promessa.** ${hoje ? `Hoje a Tua Palavra me lembra: ${hoje.palavra} (${hoje.referencia}). ` : ""}${s.promessa}`,
    `**Entrego.** ${s.entrego} Em nome de Jesus, amém.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

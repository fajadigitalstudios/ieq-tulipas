/**
 * Aulas prontas para o professor do Kids (textos próprios; versículos curtos da Almeida Revista e Corrigida).
 * Cada aula usa um desenho de src/components/kids/jogos/desenhos-pintar.ts e gera as folhas para imprimir.
 */
export type AulaKids = {
  slug: string;
  titulo: string;
  texto: string;
  ideia: string;
  /** Slug do desenho para colorir. */
  desenho: string;
  versiculo: string;
  /** Palavras do versículo que viram espaço em branco na folha de atividades. */
  esconder: string[];
  materiais: string[];
  chegada: string;
  historia: string[];
  perguntas: string[];
  atividade: string;
  oracao: string;
  emCasa: string;
  /** Para o caça-palavras: sem acento, até 9 letras. */
  palavras: string[];
  extra?: { href: string; nome: string };
};

export const AULAS_KIDS: AulaKids[] = [
  {
    slug: "criacao", titulo: "Deus fez tudo", texto: "Gênesis 1", desenho: "borboleta",
    ideia: "Deus criou o mundo inteiro e gostou muito do que fez. Ele também fez você!",
    versiculo: "E viu Deus tudo quanto tinha feito, e eis que era muito bom. (Gênesis 1:31)", esconder: ["Deus", "bom"],
    materiais: ["Uma folha, uma flor ou uma pedrinha", "Giz de cera", "Cola e papéis coloridos picados"],
    chegada: "Passe uma folha ou flor de mão em mão. Cada criança diz uma coisa que Deus fez: um bicho, uma comida, um lugar.",
    historia: [
      "No começo não havia nada: nem sol, nem árvore, nem passarinho. Só havia Deus. Então Deus falou: “Haja luz!”. E a luz apareceu!",
      "Deus separou o céu e o mar. Fez a terra com plantas, flores e frutas. Colocou o sol para o dia, a lua e as estrelas para a noite. Encheu o mar de peixes e o céu de pássaros.",
      "Depois Ele fez os animais: o leão, a formiga, a borboleta. E, por último, fez as pessoas, para serem amigas dele e cuidarem do mundo.",
      "Deus olhou para tudo e ficou feliz: era muito bom! E no sétimo dia Ele descansou.",
    ],
    perguntas: ["O que Deus fez primeiro?", "Qual bicho você acha mais bonito?", "Como podemos cuidar do que Deus fez?"],
    atividade: "Pintar a borboleta e colar papel picado nas asas. Dobre ao meio: as asas batem!",
    oracao: "Senhor, obrigado porque o Senhor fez o mundo tão bonito e também fez a mim. Amém.",
    emCasa: "Dê uma volta com a criança e agradeçam juntos por três coisas que Deus fez.",
    palavras: ["LUZ", "SOL", "MAR", "PEIXE", "FLOR", "DEUS", "ESTRELA"],
  },
  {
    slug: "noe", titulo: "Noé e a arca", texto: "Gênesis 6 a 9", desenho: "arca",
    ideia: "Noé obedeceu a Deus, e Deus cuidou dele. Deus cumpre o que promete.",
    versiculo: "O meu arco tenho posto na nuvem. (Gênesis 9:13)", esconder: ["arco", "nuvem"],
    materiais: ["Bichinhos de brinquedo ou figuras", "Uma caixa (a arca)", "Lápis nas cores do arco-íris"],
    chegada: "Cada criança imita um bicho e os outros adivinham. Depois todos entram na “arca” de dois em dois.",
    historia: [
      "As pessoas estavam fazendo muita coisa errada e tinham esquecido de Deus. Mas Noé era amigo de Deus e fazia o que era certo.",
      "Deus disse a Noé: “Construa um barco bem grande, porque vai chover muito”. Noé obedeceu, mesmo sem ver nenhuma nuvem no céu. Ele trabalhou e trabalhou.",
      "Os animais foram chegando: leões, girafas, ovelhas. Noé e a família entraram também, e Deus fechou a porta. Choveu quarenta dias e quarenta noites! A arca balançava, mas todos estavam seguros.",
      "Um dia a chuva parou e uma pombinha trouxe uma folha verde. Quando saíram, Deus colocou no céu um arco-íris: era a promessa de que nunca mais cobriria a terra toda de água.",
    ],
    perguntas: ["O que Deus pediu a Noé?", "Como você acha que era dentro da arca?", "O que o arco-íris nos lembra?"],
    atividade: "Pintar a arca e o arco-íris na ordem: vermelho, laranja, amarelo e verde, de fora para dentro.",
    oracao: "Deus, ajuda-me a obedecer como Noé. Obrigado porque o Senhor cumpre as suas promessas. Amém.",
    emCasa: "Escolham uma ordem simples da semana (guardar os brinquedos) para obedecer com alegria.",
    palavras: ["NOE", "ARCA", "CHUVA", "POMBA", "ANIMAIS", "PROMESSA"],
    extra: { href: "/kids/jogos/memoria-da-arca", nome: "Memória da Arca" },
  },
  {
    slug: "davi", titulo: "Davi e Golias", texto: "1 Samuel 17", desenho: "davi",
    ideia: "Com Deus, o pequeno não precisa ter medo do grande.",
    versiculo: "Do Senhor é a guerra. (1 Samuel 17:47)", esconder: ["Senhor"],
    materiais: ["Fita no chão ou na parede com 2,90 m (a altura de Golias)", "Bolinhas de papel", "Um alvo de cartolina"],
    chegada: "Cada criança se deita ao lado da fita no chão para ver como Golias era alto. Quantas crianças cabem?",
    historia: [
      "Davi era o irmão mais novo e cuidava das ovelhas do pai. Um dia foi levar comida para os irmãos, que eram soldados.",
      "Lá ele viu um gigante chamado Golias, que gritava e zombava de Deus. Todos os soldados tremiam de medo. Davi disse: “Eu vou. Deus, que me livrou do leão e do urso, vai me ajudar”.",
      "O rei quis dar a Davi uma armadura, mas era pesada demais. Davi pegou só a sua funda e cinco pedrinhas do riacho.",
      "Golias riu dele. Davi respondeu: “Você vem com espada, e eu venho em nome do Senhor!”. Ele girou a funda, a pedra voou e o gigante caiu. Todos viram que é Deus quem dá a vitória.",
    ],
    perguntas: ["Por que os soldados estavam com medo?", "Em quem Davi confiou?", "De que você tem medo? Vamos contar para Deus?"],
    atividade: "Jogar cinco bolinhas de papel no alvo. A cada acerto, todos dizem: “Deus é mais forte!”.",
    oracao: "Deus, quando eu tiver medo, lembra-me de que o Senhor está comigo. Amém.",
    emCasa: "Pergunte à criança qual é o “gigante” dela e orem juntos por isso.",
    palavras: ["DAVI", "GOLIAS", "PEDRA", "FUNDA", "OVELHA", "CORAGEM"],
    extra: { href: "/kids/jogos/vestir", nome: "Hora de se Vestir (Davi, o pastor)" },
  },
  {
    slug: "daniel", titulo: "Daniel e os leões", texto: "Daniel 6", desenho: "leao",
    ideia: "Daniel orava todos os dias. Deus ouve e protege quem confia nele.",
    versiculo: "O meu Deus enviou o seu anjo e fechou a boca dos leões. (Daniel 6:22)", esconder: ["anjo", "boca"],
    materiais: ["Pratinhos de papel amarelos", "Tiras de papel laranja", "Cola"],
    chegada: "Brinque de “Leão dorminhoco”: todos rugem; quando o professor levanta a mão, os leões fecham a boca e dormem.",
    historia: [
      "Daniel amava a Deus e orava três vezes por dia, de janela aberta. Ele trabalhava para o rei e era muito correto.",
      "Alguns homens tinham inveja dele e convenceram o rei a fazer uma lei: ninguém podia orar a Deus por trinta dias. Quem orasse iria para a cova dos leões!",
      "Daniel soube da lei e continuou orando, como sempre fazia. Então o colocaram na cova. O rei ficou triste e nem conseguiu dormir.",
      "De manhã, o rei correu até lá e gritou: “Daniel, o seu Deus o salvou?”. E Daniel respondeu: “Sim! Deus mandou o seu anjo e os leões não me machucaram”. E o rei mandou todos respeitarem o Deus de Daniel.",
    ],
    perguntas: ["Quantas vezes por dia Daniel orava?", "Quem fechou a boca dos leões?", "Quando você gosta de orar?"],
    atividade: "Fazer a juba do leão colando tiras de papel em volta do pratinho.",
    oracao: "Senhor, quero ser seu amigo e falar com o Senhor todos os dias, como Daniel. Amém.",
    emCasa: "Combinem três momentos de oração bem curtinhos: ao acordar, ao comer e ao dormir.",
    palavras: ["DANIEL", "LEAO", "ANJO", "REI", "ORAR", "COVA"],
  },
  {
    slug: "jonas", titulo: "Jonas e o grande peixe", texto: "Jonas 1 a 4", desenho: "jonas",
    ideia: "Não dá para fugir de Deus. Ele nos dá uma nova chance e ama todas as pessoas.",
    versiculo: "Do Senhor vem a salvação. (Jonas 2:9)", esconder: ["Senhor", "salvação"],
    materiais: ["Um lençol azul (o mar)", "Um barquinho de papel", "Giz de cera"],
    chegada: "Segurem juntos o lençol e façam ondas: mar calmo, mar agitado, tempestade! O barquinho precisa ficar em cima.",
    historia: [
      "Deus disse a Jonas: “Vá à cidade de Nínive e diga que eles precisam mudar de vida”. Mas Jonas não queria ir. Ele entrou num barco para o outro lado!",
      "Veio uma tempestade muito forte. Jonas contou aos marinheiros: “A culpa é minha, estou fugindo de Deus. Podem me jogar no mar”. Quando ele caiu na água, o mar se acalmou.",
      "Deus mandou um grande peixe, que engoliu Jonas. Ele ficou três dias lá dentro, no escuro, e orou pedindo perdão. O peixe então o deixou na praia.",
      "Deus falou de novo: “Vá a Nínive”. Dessa vez Jonas obedeceu! O povo ouviu, pediu perdão, e Deus perdoou todo mundo.",
    ],
    perguntas: ["Por que Jonas entrou no barco?", "O que ele fez dentro do peixe?", "Deus dá uma nova chance para nós também?"],
    atividade: "Pintar o grande peixe e desenhar Jonas orando dentro da barriga.",
    oracao: "Deus, perdoa-me quando eu não obedeço. Obrigado por me dar uma nova chance. Amém.",
    emCasa: "Contem um para o outro uma coisa pela qual precisam pedir desculpas, e façam as pazes.",
    palavras: ["JONAS", "PEIXE", "BARCO", "MAR", "NINIVE", "PERDAO"],
  },
  {
    slug: "bom-pastor", titulo: "A ovelha perdida", texto: "Lucas 15:3-7 e Salmo 23", desenho: "ovelha",
    ideia: "Jesus conhece cada um pelo nome e nunca desiste de nós.",
    versiculo: "O Senhor é o meu pastor; nada me faltará. (Salmo 23:1)", esconder: ["pastor", "faltará"],
    materiais: ["Uma ovelhinha de papel", "Algodão", "Cola"],
    chegada: "Esconda a ovelhinha na sala. As crianças procuram enquanto o professor diz “está frio” ou “está quente”.",
    historia: [
      "Jesus contou esta história: um pastor tinha cem ovelhas. Ele conhecia todas e cuidava de cada uma.",
      "Numa noite ele foi contar: noventa e sete, noventa e oito, noventa e nove… Faltava uma! Uma ovelhinha tinha se perdido.",
      "O pastor deixou as outras no campo e saiu para procurar. Subiu morro, olhou atrás das pedras, chamou por ela. Até que ouviu bem baixinho: “Béé!”.",
      "Ele colocou a ovelhinha nos ombros e voltou feliz. Chamou os amigos e fez festa! Jesus disse que o céu também faz festa quando alguém volta para Deus.",
    ],
    perguntas: ["Quantas ovelhas o pastor tinha?", "Por que ele foi atrás de uma só?", "Quem é o nosso pastor?"],
    atividade: "Colar algodão na ovelhinha e escrever o nome da criança na folha: “Jesus conhece ___”.",
    oracao: "Jesus, obrigado porque o Senhor é o meu pastor e sabe o meu nome. Amém.",
    emCasa: "Leiam o Salmo 23 antes de dormir durante esta semana.",
    palavras: ["PASTOR", "OVELHA", "JESUS", "CAMPO", "FESTA", "CUIDAR"],
    extra: { href: "/kids/jogos/ovelha-perdida", nome: "A Ovelha Perdida" },
  },
  {
    slug: "natal", titulo: "Jesus nasceu!", texto: "Lucas 2:1-20 e Mateus 2:1-12", desenho: "belem",
    ideia: "O Natal é o aniversário de Jesus, o maior presente de Deus.",
    versiculo: "Na cidade de Davi, vos nasceu hoje o Salvador, que é Cristo, o Senhor. (Lucas 2:11)", esconder: ["nasceu", "Salvador"],
    materiais: ["Estrela de papel", "Uma caixinha de presente com um coração dentro", "Glitter ou lápis amarelo"],
    chegada: "Mostre a caixa de presente fechada. O que pode ter dentro? Abra no fim da história: Deus nos deu Jesus por amor.",
    historia: [
      "Maria e José viajaram até Belém. Maria estava esperando um bebê muito especial: o Filho de Deus. Mas a cidade estava cheia, e não havia quarto para eles.",
      "Eles ficaram num lugar simples, onde dormiam os animais. E ali, naquela noite, Jesus nasceu! Maria o enrolou em panos e o colocou numa manjedoura.",
      "No campo, uns pastores cuidavam das ovelhas. De repente apareceu um anjo cheio de luz: “Não tenham medo! Hoje nasceu o Salvador!”. E o céu se encheu de anjos cantando.",
      "Os pastores correram para ver o bebê. Depois vieram sábios de longe, seguindo uma estrela, com presentes para o Rei Jesus.",
    ],
    perguntas: ["Onde Jesus nasceu?", "Quem contou a notícia aos pastores?", "Que presente podemos dar a Jesus?"],
    atividade: "Pintar a cena de Belém e deixar a estrela bem brilhante com glitter.",
    oracao: "Jesus, feliz aniversário! Obrigado por ter vindo por mim. Amém.",
    emCasa: "Escolham juntos um brinquedo ou uma roupa em bom estado para dar a alguém.",
    palavras: ["JESUS", "MARIA", "JOSE", "BELEM", "ANJO", "ESTRELA"],
  },
  {
    slug: "paes-e-peixes", titulo: "Cinco pães e dois peixes", texto: "João 6:1-14", desenho: "paes",
    ideia: "Quando damos a Jesus o pouco que temos, Ele faz muito.",
    versiculo: "Eu sou o pão da vida. (João 6:35)", esconder: ["pão", "vida"],
    materiais: ["Pãezinhos para o lanche (pergunte antes sobre alergias)", "Uma cesta", "Giz de cera"],
    chegada: "Ponha cinco pães e dois peixes de papel na cesta. Contem juntos. Dá para toda a turma?",
    historia: [
      "Uma multidão seguiu Jesus até um monte. Ele ensinou e curou os doentes. A tarde foi passando, e todos ficaram com fome.",
      "“Onde vamos comprar pão para tanta gente?”, perguntaram os discípulos. Havia mais de cinco mil pessoas!",
      "Um menino tinha um lanche: cinco pães e dois peixinhos. Ele podia ter escondido, mas deu tudo para Jesus.",
      "Jesus agradeceu a Deus e começou a repartir. E o pão não acabava! Todos comeram até ficar satisfeitos, e ainda sobraram doze cestos cheios.",
    ],
    perguntas: ["O que o menino tinha?", "O que Jesus fez antes de repartir?", "O que você pode dividir com um amigo?"],
    atividade: "Fazer um lanche partilhado: cada criança serve o colega antes de comer.",
    oracao: "Jesus, obrigado pela comida de todo dia. Ensina-me a repartir. Amém.",
    emCasa: "Deixe a criança ajudar a servir a mesa e fazer a oração da refeição.",
    palavras: ["PAES", "PEIXES", "MENINO", "JESUS", "CESTO", "REPARTIR"],
    extra: { href: "/kids/jogos/paes-e-peixes", nome: "Pães e Peixes" },
  },
  {
    slug: "pascoa", titulo: "Jesus está vivo!", texto: "Mateus 28:1-10", desenho: "pascoa",
    ideia: "Jesus morreu por amor a nós e ressuscitou. Ele vive para sempre!",
    versiculo: "Ele não está aqui, porque já ressuscitou. (Mateus 28:6)", esconder: ["aqui", "ressuscitou"],
    materiais: ["Uma pedra grande de papel amassado", "Um lençol para fazer o túmulo", "Lápis de cor"],
    chegada: "Brinque de boa notícia: uma criança sussurra “Jesus está vivo!” e a frase passa até o último, que grita bem alto.",
    historia: [
      "Jesus só fez o bem: curou, ensinou e amou a todos. Mesmo assim, algumas pessoas não gostavam dele. Ele morreu numa cruz, e os amigos ficaram muito tristes.",
      "Colocaram Jesus num túmulo e fecharam a entrada com uma pedra enorme. Parecia que tudo tinha acabado.",
      "No domingo bem cedinho, algumas mulheres foram até lá. A pedra estava fora do lugar, e um anjo brilhante disse: “Não tenham medo. Ele não está aqui. Ele ressuscitou!”.",
      "Elas saíram correndo, cheias de alegria, e no caminho encontraram o próprio Jesus! Ele está vivo e é nosso amigo para sempre.",
    ],
    perguntas: ["Por que os amigos de Jesus estavam tristes?", "O que as mulheres encontraram no túmulo?", "Para quem você vai contar esta notícia?"],
    atividade: "Montar o túmulo com o lençol e a pedra de papel e encenar a história.",
    oracao: "Jesus, obrigado por me amar tanto. Estou feliz porque o Senhor está vivo! Amém.",
    emCasa: "Façam um cartaz “Jesus está vivo!” e coloquem na porta de casa.",
    palavras: ["JESUS", "CRUZ", "PEDRA", "ANJO", "VIVO", "DOMINGO"],
  },
  {
    slug: "espirito-santo", titulo: "O Espírito Santo, nosso ajudador", texto: "João 14:16-27 e Atos 2", desenho: "pomba",
    ideia: "Jesus não nos deixou sozinhos: o Espírito Santo está conosco e nos dá paz.",
    versiculo: "Deixo-vos a paz, a minha paz vos dou. (João 14:27)", esconder: ["paz"],
    materiais: ["Um cata-vento ou leque", "Fitas de papel vermelhas, amarelas e laranja", "Fita adesiva"],
    chegada: "Use o leque para mexer as fitas. Vocês veem o vento? Não, mas sentem o que ele faz. Com o Espírito Santo é parecido.",
    historia: [
      "Antes de voltar para o céu, Jesus disse aos amigos: “Não vou deixar vocês sozinhos. Vou mandar um Ajudador”.",
      "Os amigos de Jesus ficaram juntos em Jerusalém, orando e esperando. Um dia ouviram um som como de um vento muito forte, que encheu a casa toda.",
      "Apareceram como que chamas de fogo sobre cada um, e todos ficaram cheios do Espírito Santo. Eles perderam o medo e começaram a falar de Jesus para todo mundo, em muitas línguas!",
      "O Espírito Santo também nos ajuda: ensina o que é certo, consola quando estamos tristes e nos dá coragem para falar de Jesus.",
    ],
    perguntas: ["Quem Jesus prometeu mandar?", "Que barulho os amigos ouviram?", "Em que você precisa de ajuda esta semana?"],
    atividade: "Fazer uma coroa de chamas com as fitas ou pintar a pombinha da paz e pendurar com barbante.",
    oracao: "Espírito Santo, enche o meu coração de paz e ajuda-me a fazer o que é certo. Amém.",
    emCasa: "Quando alguém ficar bravo, parem, respirem e peçam ajuda ao Espírito Santo juntos.",
    palavras: ["PAZ", "AMOR", "VENTO", "FOGO", "AJUDA", "ALEGRIA"],
  },
  {
    slug: "armadura", titulo: "A armadura de Deus", texto: "Efésios 6:10-18", desenho: "armadura",
    ideia: "Deus nos dá tudo de que precisamos para sermos fortes nele.",
    versiculo: "Revesti-vos de toda a armadura de Deus. (Efésios 6:11)", esconder: ["armadura"],
    materiais: ["Papelão para o escudo", "Papel-alumínio", "Fita adesiva e barbante"],
    chegada: "Brinque de estátua do soldado: marchar, parar, levantar o escudo, ajoelhar para orar.",
    historia: [
      "O apóstolo Paulo estava preso e via soldados todos os dias. Ele pensou: quem ama a Deus também precisa de uma armadura! Não para brigar com pessoas, mas para vencer o mal.",
      "O cinto é a verdade: falar sempre a verdade. A couraça é a justiça: fazer o que é certo. Nos pés, a vontade de levar a boa notícia de Jesus.",
      "O escudo é a fé: confiar em Deus nos protege. O capacete é a salvação: saber que somos de Jesus. E a espada é a Palavra de Deus, a Bíblia.",
      "E Paulo lembrou: orem o tempo todo! Assim ficamos firmes, porque a nossa força vem de Deus.",
    ],
    perguntas: ["Qual peça você achou mais legal?", "O que a espada representa?", "Como usamos o escudo da fé na escola?"],
    atividade: "Fazer um escudo de papelão com papel-alumínio e escrever nele: “Eu confio em Deus”.",
    oracao: "Deus, veste-me com a sua armadura e faz-me forte no Senhor. Amém.",
    emCasa: "De manhã, finjam vestir cada peça da armadura antes de sair de casa.",
    palavras: ["ESCUDO", "ESPADA", "CAPACETE", "CINTO", "VERDADE", "JUSTICA"],
    extra: { href: "/kids/jogos/vestir", nome: "Hora de se Vestir (armadura de Deus)" },
  },
  {
    slug: "deus-me-ama", titulo: "Deus é amor", texto: "1 João 4:7-19", desenho: "coracao",
    ideia: "Deus me ama do jeitinho que eu sou, e eu posso amar os outros.",
    versiculo: "Nós o amamos porque ele nos amou primeiro. (1 João 4:19)", esconder: ["amamos", "primeiro"],
    materiais: ["Corações de papel", "Um espelho dentro de uma caixa", "Lápis de cor"],
    chegada: "Diga: “Nesta caixa está alguém que Deus ama muito!”. Cada um olha em segredo e vê o próprio rosto no espelho.",
    historia: [
      "Você sabia que Deus já amava você antes de você nascer? Ele sabe a cor dos seus olhos, o que faz você rir e o que deixa você triste.",
      "Um dia, as mães levaram os filhos para ver Jesus. Os discípulos acharam que as crianças iam atrapalhar. Mas Jesus disse: “Deixem as crianças virem a mim!”.",
      "Jesus abraçou as crianças e as abençoou. Para Ele, nenhuma era pequena demais, barulhenta demais ou sem importância.",
      "Deus nos amou primeiro. Por isso podemos amar também: o irmão, o colega, até quem é diferente de nós.",
    ],
    perguntas: ["Quem amou primeiro?", "O que Jesus disse sobre as crianças?", "Como você mostra amor em casa?"],
    atividade: "Pintar o coração, escrever atrás o nome de alguém e entregar com um abraço.",
    oracao: "Deus, obrigado por me amar. Ajuda-me a amar as pessoas como o Senhor ama. Amém.",
    emCasa: "Cada pessoa da família diz uma coisa que ama na outra.",
    palavras: ["DEUS", "AMOR", "JESUS", "ABRACO", "AMIGO", "FAMILIA"],
  },
  {
    slug: "igreja", titulo: "A igreja é uma família", texto: "Salmo 122:1 e Atos 2:42-47", desenho: "igreja",
    ideia: "A igreja não é só o prédio: somos nós, a família de Deus.",
    versiculo: "Alegrei-me quando me disseram: Vamos à Casa do Senhor! (Salmo 122:1)", esconder: ["Casa", "Senhor"],
    materiais: ["Folha grande de papel", "Tinta lavável ou canetinhas", "Lenços umedecidos"],
    chegada: "Em roda, cada criança diz o nome e todos respondem: “Que bom que você veio!”. Receba com carinho quem é novo.",
    historia: [
      "Quando as primeiras pessoas começaram a seguir Jesus, elas queriam ficar sempre juntas. Encontravam-se no templo e nas casas.",
      "Elas aprendiam a Palavra de Deus, oravam, cantavam e comiam juntas. Se alguém precisava de alguma coisa, os outros repartiam o que tinham.",
      "Havia tanta alegria que muita gente queria conhecer Jesus também. E a família crescia a cada dia!",
      "Hoje nós somos essa família. Na igreja tem gente de todas as idades, e cada um ajuda de um jeito: cantando, recebendo, ensinando, orando.",
    ],
    perguntas: ["O que os primeiros cristãos faziam juntos?", "O que você mais gosta na igreja?", "Como uma criança pode ajudar?"],
    atividade: "Desenhar uma igreja grande no papel e enchê-la com o contorno das mãos e o nome de cada criança.",
    oracao: "Senhor, obrigado pela minha igreja e pelos meus amigos daqui. Amém.",
    emCasa: "Orem por uma família da igreja e mandem uma mensagem de carinho para ela.",
    palavras: ["IGREJA", "FAMILIA", "ORAR", "CANTAR", "AMIGOS", "ALEGRIA"],
  },
];

export const aulaDe = (slug: string) => AULAS_KIDS.find((a) => a.slug === slug);

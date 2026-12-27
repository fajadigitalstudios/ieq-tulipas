-- Mais louvores evangélicos em português no karaokê, duração dos cursos de música e matérias do blog.
insert into public.karaoke_musicas (estilo, titulo, artista, youtube_id, status, ordem)
select v.estilo, v.titulo, v.artista, v.id, 'publicado', 100 + v.n from (values
  ('adoracao', 'Me Atraiu', 'Gabriela Rocha', 'QTM8Tjqu1HQ', 0),
  ('adoracao', 'A Casa É Sua', 'Casa Worship', 'mG2RgKb-ULo', 1),
  ('adoracao', 'Ninguém Explica Deus', 'Preto no Branco', '6rmb0ukJf_w', 2),
  ('adoracao', 'Quero Conhecer Jesus', 'Alessandro Vilas Boas', 'spT0yy4cpHY', 3),
  ('adoracao', 'Oceanos', 'Ana Nóbrega', 'j99gVBCoji0', 4),
  ('adoracao', 'Acalma o Meu Coração', 'Anderson Freire', 'ec8E__YZZjc', 5),
  ('adoracao', 'Me Leva pra Casa', 'Israel Subirá', 'IX1kI3YocSU', 6),
  ('adoracao', 'Aleluia', 'Gabriela Rocha', 'OW7LgzAgHJ4', 7),
  ('adoracao', 'Vai Valer a Pena', 'Livres para Adorar', 'T-D1JVkwaTA', 8),
  ('adoracao', 'Sou Humano', 'Bruna Karla', 'bt-fm5IfuqI', 9),
  ('animado', 'Faz Chover', 'Fernandinho', 'eZ7j28Q8nmk', 10),
  ('animado', 'Ressuscita-me', 'Aline Barros', 'hqoQRZMgaVw', 11),
  ('animado', 'Rompendo em Fé', 'Comunidade da Zona Sul', '2uhkFGaHU3U', 12),
  ('animado', 'Hosana', 'Gabriela Rocha', '31b3lpYXnyg', 13),
  ('animado', 'Nada Além do Sangue', 'Fernandinho', 'U5X4nrz1zCY', 14),
  ('pentecostal', 'Sabor de Mel', 'Damares', 'jPw8VR9nFHs', 15),
  ('pentecostal', 'Desapareceu um Povo', 'Shirley Carvalhaes', 'hnKS5Zgz6Qg', 16),
  ('pentecostal', 'Marcas da Dor', 'Shirley Carvalhaes', 'jAAk0ytHFKo', 17),
  ('pentecostal', 'Mais Firme do Que Nunca', 'Rose Nascimento', 'i8c_SC5-on4', 18),
  ('sertanejo', 'É Milagre', 'André e Felipe', 'cPLxciSZSJU', 19),
  ('sertanejo', 'Circunstâncias', 'André e Felipe', '6Fd-wcFiTUY', 20),
  ('forro', 'Porque Ele Vive', 'Versão forró', 'AAJx_3e9AUY', 21),
  ('forro', 'Faz um Milagre em Mim', 'Versão piseiro', '2xvuBiLc0eE', 22),
  ('pagode', 'Faz um Milagre em Mim', 'Versão pagode', '--DMDRNVFYE', 23),
  ('rock', 'Teus Sonhos', 'Fernandinho', 'tbXGo6Wg_mQ', 24),
  ('rock', 'Te Escolhi', 'Oficina G3', 'DhlXYA-_ltQ', 25),
  ('rock', '5:50', 'Banda Resgate', 'mIVLo9qqs2o', 26),
  ('rap', '1980', 'Ao Cubo', '8YqmDUEeL48', 27),
  ('rap', 'Muita Treta', 'Pregador Luo', 'L2r7LFGoFUM', 28),
  ('harpa', 'Vencendo Vem Jesus', 'Harpa Cristã 525', 'vyjABUXqPg0', 29),
  ('harpa', 'Alvo Mais Que a Neve', 'Harpa Cristã 39', 'Q6pCqx5R2_0', 30),
  ('harpa', 'Firme nas Promessas', 'Harpa Cristã 107', '8V5uLk6YjF4', 31),
  ('harpa', 'Mais Perto Quero Estar', 'Harpa Cristã 187', 'yhSIbCdfQ9M', 32),
  ('harpa', 'Grandioso És Tu', 'Harpa Cristã 526', 'Z_bC6R5I3qw', 33),
  ('classicos', 'Consagração', 'Aline Barros', 'yLvLpi9fNzw', 34),
  ('classicos', 'Rendido Estou', 'Aline Barros e Fernandinho', 'zoz7JtYL3PI', 35),
  ('classicos', 'Lindo És', 'Livres para Adorar', 'JG4ZUI0EtAk', 36),
  ('classicos', 'Faz um Milagre em Mim', 'Regis Danese', 'nT9iPdIpG3Y', 37)) v(estilo, titulo, artista, id, n)
where not exists (select 1 from public.karaoke_musicas k where k.youtube_id = v.id);

-- Duração lida no YouTube em 27/12/2026
update public.aulas a set duracao_seg = v.s from (values
  ('YmfdOYta-yc', 741), ('vpgo9G-A0jE', 318), ('ebDzih1xOBk', 960), ('UyejoizuRhE', 251), ('PN-JfyVooc0', 1056), ('HUkTO0TVTQA', 763),
  ('8ugDoc1in8s', 1811), ('uU-mmYqomFU', 740), ('pvyulDda2Qs', 262), ('ZA-rf2XLtho', 471), ('AOAym5MvXO8', 762), ('YuFEtfQYEt0', 520),
  ('O4zEvDR7sEo', 1008), ('gTP1lLSXq4s', 171), ('VxReYbUEBEA', 889), ('RI96UEiSTkY', 638), ('YEp4Afu8NgY', 879), ('HNroRYIb3y4', 420),
  ('5f6w3YgLObQ', 422), ('fRTE_JZS1sk', 446), ('RCDO4nf-67A', 54), ('hvjC4lA7_bo', 492), ('XT9Tye2n8nk', 1009), ('HdF2XVlRmUw', 618),
  ('tQXegASz1jI', 303), ('E3Vlwx0dMws', 708), ('eP82N47INkQ', 2140), ('Ek8WCyrwfMo', 459), ('-Lo1XuxAU20', 371), ('0EbXc_nvjB0', 80),
  ('9izQlZDgj1s', 310), ('VIBGAHASr1Y', 829), ('rDuyDdLyBq4', 5705), ('RhVADV3Uark', 393), ('RI76RnQ4Fc0', 797), ('2AhOhe-crgw', 597),
  ('yGk17aAZNyM', 322), ('zDQkah6Imtc', 710), ('toyyvHbiYnU', 784), ('o-_YRO8IjG0', 253), ('d1SXjVkA38k', 343), ('8AVCUP_7Rpg', 385),
  ('JAi4_q0xvg4', 661), ('MNdctTWEGAg', 368), ('_gBkVZDQRD0', 767), ('J6o_jW6I7SU', 1104), ('kwogFOYIQ0s', 207), ('9Z38Qf_oVKk', 709),
  ('p3W1w9MC0w4', 514), ('8OOaFQFaKC8', 507), ('dm0WZqiKG_s', 508), ('JQGSaIyeLOg', 328), ('LS8tzOxnFB0', 283), ('QU7CMGs1AK8', 189),
  ('vDEglHjH7XA', 879), ('JWCvToAH-o0', 1506), ('v-d56XKaue8', 292), ('aALlhTlmOgQ', 1192), ('vx6k7oNklT4', 948), ('abIpSJI346Q', 207),
  ('jz4Zat5nCwE', 894), ('Deqj6o3V73Y', 1161), ('EzworwtodP4', 1986), ('1v5KXlkOPeI', 368), ('v7yhT6w1zsU', 1956), ('Qw8xZWFiRIQ', 589),
  ('ish5uh8qOzQ', 936), ('6o4tWiHu-AY', 1133), ('GZuYEpj1rxA', 1186), ('c8Qj-M0MpiQ', 710), ('LNlFk2vI51k', 592), ('vJyofHuehyI', 276),
  ('JJ3nM5F6jm8', 954), ('qDlXLqULypY', 379), ('viq6J7ZmAZg', 823), ('UUGvi7dEcac', 369), ('MkRbZ0QrNZU', 910), ('Cs8WrjAdRRw', 944),
  ('znyUphMgG-o', 434), ('wm8FyL_oAEA', 1390), ('Tdfy7eAsoQk', 226), ('ufrnRghISFw', 205), ('9nxLsed48gg', 796), ('u26nsS2Gdus', 599),
  ('GiWZuWPo8Iw', 469), ('z-nPYlTshzE', 1114), ('CWWoPEXaOm0', 683), ('jp51xSxv5bE', 189), ('_DtBKVVyjTY', 1100), ('jP3jUxxERKU', 1631)) v(id, s)
where a.midia_id = v.id and a.duracao_seg is null;
update public.cursos c set carga_horaria_min = t.m from (select curso_id, round(sum(duracao_seg) / 60.0)::int m from public.aulas group by curso_id) t
where t.curso_id = c.id and coalesce(c.carga_horaria_min, 0) = 0 and t.m > 0;

insert into public.noticias (slug, titulo, linha_fina, corpo, capa_url, categoria, destaque, status, publicado_em, autor_id) values
('horarios-dos-cultos-ieq-tulipas', 'Domingo de manhã, domingo à noite e sexta: venha para os cultos', 'Três horários fixos toda semana no Jardim das Tulipas, em Jundiaí. Veja como chegar e como não esquecer.', 'Toda semana a IEQ Tulipas abre as portas nestes horários:

- **Domingo, 8h30:** culto da manhã
- **Domingo, 19h:** culto da noite
- **Sexta-feira, 19h30:** culto de sexta

Quando a igreja marca outro encontro, ele aparece na [Agenda](/agenda). É lá que você confere se algum horário mudou por causa de feriado ou evento especial.

> “Alegrei-me quando me disseram: Vamos à casa do Senhor.” Salmo 122:1

## É a sua primeira vez?

Pode vir como está. Você não precisa ser membro, não precisa conhecer ninguém e não precisa levar nada. Se quiser saber mais antes, a página [Sou novo](/sou-novo) mostra o endereço, o caminho no mapa e o que acontece no culto.

Chegue uns minutos antes. Dá tempo de encontrar um lugar com calma e conversar com a equipe da recepção.

## Vai trazer as crianças?

Traga. Durante o culto elas podem ficar na Área Kids com a equipe. Durante a semana, o espaço [Kids](/kids) continua em casa, com histórias, músicas e desenhos para pintar.

## Para não esquecer

Na página [Lembretes](/lembretes) você escolhe com quanto tempo quer ser avisado: meia hora, uma hora, duas horas ou um dia antes. Os cultos entram na agenda do seu celular, com alarme.

A gente se vê no domingo.', '/fotos-dia/26.jpg', 'cultos', false, 'publicado', now() - interval '5 minutes', null),
('lembretes-no-celular-devocional-e-cultos', 'Novidade: o celular agora lembra você do devocional e do culto', 'Escolha o que quer receber e em que horário. Tudo começa desligado, e você liga só o que ajudar.', 'A gente começa o ano querendo ler a Bíblia todo dia. Aí vem a rotina. Para ajudar, o site ganhou uma página de [Lembretes](/lembretes).

## O que dá para ligar

1. **Devocional do dia.** Todos os dias, na hora que você escolher.
2. **Cultos e eventos.** Meia hora, uma hora, duas horas ou um dia antes.
3. **Suas escalas.** Para quem serve em algum ministério: um aviso na véspera e outro no dia. Este precisa de conta no site.

Nada vem ligado. Se você não quiser, não recebe.

## Dois jeitos de receber

**Na agenda do celular.** Os dias entram no calendário que você já usa, com alarme. Funciona mesmo com o site fechado.

**Na tela do celular.** Chega um aviso da igreja, como os dos aplicativos. Para isso você precisa entrar na sua conta. No iPhone, também é preciso colocar a igreja na tela inicial antes, e a própria página mostra como.

## Mudou de ideia?

Volte à página e desligue. Leva alguns segundos.

> “Pela manhã ouvirás a minha voz, ó Senhor; pela manhã me apresentarei a ti, e vigiarei.” Salmo 5:3

[Ligar meus lembretes](/lembretes)', '/fotos-dia/02.jpg', 'igreja', false, 'publicado', now() - interval '10 minutes', null),
('ler-a-biblia-em-2027-por-onde-comecar', 'Quer ler a Bíblia em 2027? Comece pequeno e comece hoje', 'Planos de um ano, de 100 dias e de 90 dias, e um jeito simples de não desistir em fevereiro.', 'Muita gente tenta ler a Bíblia inteira em janeiro e para no meio de Levítico. O problema quase nunca é falta de vontade. É começar grande demais.

## Escolha um tamanho que cabe no seu dia

Nos [Planos de leitura](/estudar/planos) há caminhos diferentes:

- **Em um ano:** para passar pela Bíblia toda com calma.
- **Em 90 ou 100 dias:** para quem quer um desafio com data para acabar.
- **Por tema:** séries curtas, com reflexão e oração, sobre assuntos do dia a dia.

Se você nunca leu, um bom começo é um Evangelho. Marcos é o mais curto dos quatro. João mostra com clareza quem é Jesus.

## Quatro combinados que ajudam

1. **Marque hora e lugar.** Depois do café, no ônibus, antes de dormir. Sempre no mesmo momento.
2. **Leia pouco e pense no que leu.** Um capítulo com atenção vale mais que cinco correndo.
3. **Anote uma frase.** O que Deus me mostrou hoje?
4. **Perdeu um dia? Siga em frente.** Não tente pagar a dívida. Continue de onde parou.

## Cansou a vista?

A [Bíblia do site](/estudar/biblia) lê em voz alta. Coloque para ouvir enquanto lava a louça ou arruma a casa.

> “Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.” Salmo 119:105

Se nunca fez um devocional, veja [como fazer, em 5 passos](/devocional/como-fazer), com um exemplo pronto.', '/fotos-dia/17.jpg', 'estudos', false, 'publicado', now() - interval '15 minutes', null),
('cursos-gratis-da-ieq-tulipas', '100 cursos grátis para aprender sem sair de casa', 'Música, Bíblia, finanças, negócios e trabalho. Quase todos têm prova e certificado no final.', 'A igreja reuniu **100 cursos em vídeo**, todos de graça, nas [Trilhas](/estudar/trilhas). São mais de mil aulas, feitas por professores e instituições que publicam no YouTube e organizadas em sequência.

## O que tem para aprender

- **Louvor:** violão, teclado, bateria, baixo, guitarra, voz, saxofone, violino, percussão e teoria musical.
- **Bíblia e ministérios:** ensino bíblico, mídia, recepção, missões e Libras cristã.
- **Vida e trabalho:** finanças, reforço escolar, primeiros socorros e outros cursos abertos à comunidade.
- **Negócios:** começar do zero, vender, cuidar do dinheiro e formalizar como MEI.

## Como funciona

1. Crie a sua conta no site.
2. Escolha o curso e assista no seu ritmo. O site guarda onde você parou.
3. No fim, faça a prova. Passou, o certificado sai na hora, com o seu nome e a carga horária.

Errou? Pode refazer. Só três cursos bem curtos não têm prova nem certificado.

## É bom saber

São cursos livres. Servem para aprender e para mostrar que você estudou, mas não substituem um diploma escolar ou profissional.

[Escolher um curso](/estudar/trilhas)', '/fotos-dia/38.jpg', 'estudos', false, 'publicado', now() - interval '20 minutes', null),
('karaoke-gospel-na-sua-reuniao', 'Karaokê gospel: chame a família e solte a voz', 'São 98 louvores em português, em dez estilos, da Harpa Cristã ao rock. A letra aparece na tela.', 'Sabe aquela noite em que a família está reunida e ninguém sabe o que fazer? Abra o [Karaokê gospel](/estudar/jogos/karaoke) na televisão.

São **98 louvores em português**, separados em dez estilos: adoração, louvor animado, pentecostal, sertanejo, forró, pagode, rock, rap, Harpa Cristã e clássicos.

## Como usar

1. Abra o site no computador ou no celular e ligue na TV, se puder.
2. Escolha o estilo e a música.
3. Cante com a letra na tela.

O jogo pode usar o microfone do aparelho para marcar pontos. O navegador pede a sua permissão antes. Se não quiser, dá para cantar do mesmo jeito.

## Ideias para o grupo

- **Duelo de gerações:** avós cantam um hino da Harpa, netos respondem com um louvor de hoje.
- **Sorteio de estilo:** quem gosta de rock canta forró.
- **Intervalo com perguntas:** entre uma música e outra, jogue o [Show do Milhão Bíblico](/estudar/jogos/show-do-milhao).

> “Cantai ao Senhor um cântico novo, cantai ao Senhor, todos os moradores da terra.” Salmo 96:1', '/fotos-dia/49.jpg', 'jovens', false, 'publicado', now() - interval '25 minutes', null),
('ferias-com-as-criancas-e-a-biblia', 'Férias em casa: a Bíblia também é brincadeira', 'Desenhos para imprimir, músicas e jogos no espaço Kids, sem anúncio e sem cadastro.', 'As crianças estão de férias, e o dia ficou comprido. O espaço [Kids](/kids) ajuda a preencher uma parte dele com coisa boa.

## Uma tarde pronta

1. **Escolha uma história.** Em [aulas prontas](/kids/professor) há Noé e a arca, Davi e Golias, Daniel e os leões, Jonas e outras.
2. **Leia junto.** Cada aula mostra a passagem da Bíblia.
3. **Imprima o desenho** e deixe pintar enquanto vocês conversam.
4. **Termine com uma** [música](/kids/musicas) e uma oração curta. A criança pode orar com as palavras dela.

Está sem impressora? Os [jogos](/kids/jogos) funcionam no celular.

## Por que os pais podem ficar tranquilos

A área Kids não pede cadastro de criança, não mostra propaganda e não leva para fora do site. Mesmo assim, fique por perto. A melhor parte é brincar junto.

> “Instrui o menino no caminho em que deve andar, e até quando envelhecer não se desviará dele.” Provérbios 22:6', '/fotos-dia/34.jpg', 'kids', false, 'publicado', now() - interval '30 minutes', null),
('quem-somos-igreja-quadrangular', 'Por que “Quadrangular”? Os quatro lados da nossa fé', 'O nome nasceu em 1922, em uma tenda nos Estados Unidos, e fala de quatro retratos de Jesus.', 'Muita gente passa na frente da igreja e pergunta o que quer dizer “Quadrangular”. A resposta está em Jesus.

Em 1922, em Oakland, nos Estados Unidos, a evangelista **Aimee Semple McPherson** pregava sobre a visão do profeta Ezequiel: seres com quatro rostos, de homem, leão, boi e águia. Nos quatro, ela enxergou quatro retratos de Jesus.

- **O Salvador.** Ele morreu e ressuscitou por nós.
- **O que batiza com o Espírito Santo.** Ele dá força para viver a fé.
- **O que cura.** Ele se importa com a nossa dor.
- **O Rei que vem.** Ele prometeu voltar.

## Como chegou ao Brasil

A primeira Igreja Quadrangular do país começou em 1951, em São João da Boa Vista, no interior de São Paulo, com os missionários Harold e Mary Williams. Dois anos depois vieram as campanhas em tendas de lona.

## Quer se aprofundar?

O estudo [No que crê a Igreja Quadrangular](/igreja/doutrina) traz a visão de Ezequiel, a vida de Aimee ano a ano, a declaração de fé e as fontes de onde tiramos cada informação.

> “Jesus Cristo é o mesmo ontem, e hoje, e eternamente.” Hebreus 13:8

E a melhor forma de conhecer é vir. Veja os [horários dos cultos](/agenda).', '/fotos-dia/05.jpg', 'igreja', false, 'publicado', now() - interval '35 minutes', null)
on conflict (slug) do nothing;

-- A matéria do site novo continua sendo a manchete (é a única com destaque), com o que mudou desde então
update public.noticias set destaque = true, corpo = replace(replace(corpo,
  'E vem aí o **Game Show**, que vai transformar o culto de jovens ou a célula num programa de perguntas ao vivo, com cada um respondendo pelo próprio celular.',
  'O **Game Show** transforma o culto de jovens ou a célula num programa de perguntas ao vivo, com cada um respondendo pelo próprio celular. E o **Karaokê gospel** põe a letra na tela para todo mundo cantar.'),
  '## E agora?', E'## Conheça em um minuto\n\nO [passeio pelo site](/passeio) mostra o principal, com música. E na página [Lembretes](/lembretes) você pede para o celular avisar do devocional e dos cultos.\n\n## E agora?')
where slug = 'novo-site-da-ieq-tulipas-esta-no-ar' and corpo not like '%/passeio%';

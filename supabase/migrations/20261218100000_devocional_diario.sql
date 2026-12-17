-- Devocional diário (estilo "4 passos"): frase, passagem, devocional e oração.
-- A equipe cadastra no painel; cada dia mostra o devocional daquela data.

create table public.devocionais (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  data          date not null unique,
  titulo        text not null check (char_length(titulo) <= 120),
  frase         text not null check (char_length(frase) <= 400),
  frase_autor   text check (char_length(frase_autor) <= 120),
  passagem      text not null check (char_length(passagem) <= 60),
  texto         text not null,
  oracao        text not null,
  capa_url      text,
  pregacao_id   uuid references public.pregacoes (id) on delete set null,
  status        public.status_publicacao not null default 'rascunho',
  publicar_em   timestamptz,
  demo          boolean not null default false,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index devocionais_data_idx on public.devocionais (data desc) where status = 'publicado';
create index devocionais_pregacao_idx on public.devocionais (pregacao_id);

alter table public.devocionais enable row level security;
create policy "devocionais: público" on public.devocionais for select
  using (public.visivel(status, publicar_em) or public.e_equipe());
create policy "devocionais: editor" on public.devocionais for all to authenticated
  using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- Progresso de cada pessoa: um registro por passo concluído. Só o dono vê.
create table public.devocional_progresso (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  devocional_id uuid not null references public.devocionais (id) on delete cascade,
  passo         text not null check (passo in ('frase', 'passagem', 'devocional', 'oracao')),
  dia           date not null,
  criado_em     timestamptz not null default now(),
  primary key (user_id, devocional_id, passo)
);

create index devocional_progresso_dia_idx on public.devocional_progresso (user_id, dia desc);

alter table public.devocional_progresso enable row level security;
create policy "devocional progresso: dono" on public.devocional_progresso for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Devocionais de exemplo (demo = aguardando validação da igreja)
-- ---------------------------------------------------------------------
insert into public.devocionais (slug, data, titulo, frase, frase_autor, passagem, texto, oracao, status, demo) values
('deus-cuida-de-mim', '2026-12-15', 'Deus cuida de mim',
 'Quem tem o Senhor como pastor não caminha sozinho, nem nos vales.', null,
 'Salmos 23:1-6',
 $t$Davi conhecia bem a vida de pastor. Sabia que uma ovelha sozinha não encontra pasto, não acha água limpa e não percebe o perigo chegando. Por isso, quando ele diz "o Senhor é o meu pastor", está dizendo: eu dependo dEle para tudo.

Repare que o salmo não promete uma vida sem vales. Ele fala do "vale da sombra da morte". A promessa não é a ausência do vale, é a presença do Pastor dentro dele: "tu estás comigo".

Talvez hoje você esteja atravessando um vale: uma doença, uma conta que não fecha, uma saudade. O Pastor não ficou do lado de fora. Ele caminha com você, com a vara para proteger e o cajado para conduzir.

Hoje, troque a pergunta "por que estou neste vale?" por "quem está comigo neste vale?". A resposta muda tudo.$t$,
 $t$Senhor, Tu és o meu pastor.

Obrigado porque não preciso atravessar os vales sozinho. Quando eu sentir medo, lembra-me de que Tu estás comigo.

Conduz os meus passos hoje, cuida da minha casa e renova a minha alma.

Em nome de Jesus, amém.$t$,
 'publicado', true),

('paz-no-meio-da-tempestade', '2026-12-16', 'Paz no meio da tempestade',
 'A tempestade pode ser grande, mas quem está no barco com você é maior.', null,
 'Marcos 4:35-41',
 $t$Os discípulos fizeram exatamente o que Jesus mandou: entraram no barco para passar ao outro lado. Mesmo obedecendo, a tempestade veio. Isso nos ensina que estar na vontade de Deus não nos livra de todos os ventos.

Enquanto o barco se enchia de água, Jesus dormia. Os discípulos gritaram: "Mestre, não te importa que pereçamos?". Quantas vezes já fizemos essa mesma oração, achando que Deus estava distante.

Jesus se levantou, falou com o vento e com o mar, e veio uma grande calmaria. Depois perguntou: "Por que sois tão tímidos? Ainda não tendes fé?". A fé não é a ausência de medo; é lembrar quem está no barco.

Qual é a tempestade que está balançando o seu barco hoje? Leve-a a Jesus. Ele continua tendo autoridade sobre o vento e o mar.$t$,
 $t$Jesus, Tu estás no meu barco.

Às vezes o vento é forte e eu acho que vou afundar. Acalma o meu coração e fala às tempestades da minha vida.

Aumenta a minha fé para confiar em Ti mesmo quando eu não entendo o que está acontecendo.

Em Teu nome, amém.$t$,
 'publicado', true),

('forca-para-recomecar', '2026-12-17', 'Força para recomeçar',
 'Deus não se cansa de quem está cansado.', null,
 'Isaías 40:28-31',
 $t$O povo de Israel estava cansado. Tinha passado por derrotas, exílio e espera. É para gente cansada que Isaías escreve: "o Senhor não se cansa, nem se fatiga".

O texto diz que até os jovens se cansam e caem. Ou seja, força humana tem limite. Mas existe uma força que não vem de nós: "os que esperam no Senhor renovarão as suas forças".

Esperar no Senhor não é ficar parado. É continuar caminhando confiando que Ele vai suprir. Às vezes Ele nos faz voar como águias; outras vezes nos dá força para correr; e, nos dias mais difíceis, força simplesmente para andar sem desistir.

Se você está cansado hoje, não tente recomeçar sozinho. Peça a Deus a força que vem dEle.$t$,
 $t$Pai, eu estou cansado.

Tu conheces o meu limite e não Te cansas de mim. Renova as minhas forças hoje.

Se eu puder voar, que eu voe; se eu só conseguir andar, que eu ande firme, confiando em Ti.

Em nome de Jesus, amém.$t$,
 'publicado', true),

('amor-que-nao-desiste', '2026-12-18', 'Amor que não desiste',
 'Amar é escolher o bem do outro, mesmo quando custa.', null,
 '1 Coríntios 13:4-8',
 $t$Esse texto é lido em muitos casamentos, mas Paulo o escreveu para uma igreja cheia de brigas, ciúmes e divisões. Ele estava mostrando como o amor se comporta no dia a dia.

Repare que quase tudo na lista são atitudes, não sentimentos: ser paciente, ser bondoso, não se irritar facilmente, não guardar rancor. O amor bíblico é uma decisão que vira prática.

Ninguém ama assim por esforço próprio. Esse é o jeito que Deus nos ama: com paciência, sem desistir de nós. Quando recebemos esse amor, aprendemos a oferecê-lo.

Pense em uma pessoa difícil de amar na sua vida. Qual atitude desse texto você pode praticar com ela hoje?$t$,
 $t$Senhor, obrigado por me amar com paciência.

Ensina-me a amar como Tu amas: sem guardar rancor, sem me irritar à toa, buscando o bem do outro.

Coloco diante de Ti as pessoas que tenho dificuldade de amar. Muda o meu coração primeiro.

Em nome de Jesus, amém.$t$,
 'publicado', true),

('ansiedade-entregue', '2026-12-19', 'Ansiedade entregue',
 'Aquilo que você entrega em oração, Deus guarda com paz.', null,
 'Filipenses 4:4-9',
 $t$Paulo escreveu essas palavras preso. Mesmo assim, fala de alegria e de paz. Ele não estava negando o problema; estava mostrando para onde levar o problema.

"Não andeis ansiosos de coisa alguma" vem acompanhado de uma instrução: "em tudo, sejam conhecidas diante de Deus as vossas petições, pela oração e súplica, com ação de graças". A ansiedade é trocada pela oração.

A promessa é linda: a paz de Deus, que excede todo o entendimento, vai guardar o coração e os pensamentos. Guardar é como um soldado protegendo uma cidade.

Depois, Paulo ensina a cuidar da mente: pensar no que é verdadeiro, justo, puro e amável. O que você tem deixado ocupar seus pensamentos?$t$,
 $t$Pai, eu entrego a Ti o que está me deixando ansioso.

Tu conheces cada detalhe. Obrigado porque estás perto e cuidas de mim.

Guarda o meu coração e os meus pensamentos com a Tua paz, e ajuda-me a pensar no que é bom e verdadeiro.

Em nome de Jesus, amém.$t$,
 'publicado', true),

('luz-no-caminho', '2026-12-20', 'Luz no caminho',
 'A Palavra não ilumina a estrada inteira, mas sempre o próximo passo.', null,
 'Salmos 119:105-112',
 $t$Nos tempos bíblicos, uma lâmpada era uma pequena vasilha de barro com azeite. Ela não iluminava a estrada inteira, só o suficiente para o próximo passo.

Assim é a Palavra de Deus. Muitas vezes queremos saber o plano completo para os próximos anos, mas Deus nos dá luz para hoje. E, passo a passo, chegamos aonde Ele quer.

O salmista diz que escolheu os mandamentos de Deus como herança e inclinou o coração para cumpri-los. A Palavra ilumina quem decide caminhar por ela.

Separe alguns minutos hoje para ler a Bíblia sem pressa. Peça que Deus mostre qual é o próximo passo.$t$,
 $t$Senhor, a Tua Palavra é lâmpada para os meus pés.

Não preciso ver o caminho inteiro; preciso confiar em Ti no próximo passo.

Dá-me amor pela Tua Palavra e coragem para obedecer ao que eu ler.

Em nome de Jesus, amém.$t$,
 'publicado', true),

('o-deus-que-vem-ate-nos', '2026-12-21', 'O Deus que vem até nós',
 'No Natal, Deus não mandou um recado: Ele veio pessoalmente.', null,
 'Lucas 2:8-14',
 $t$Os primeiros a ouvir sobre o nascimento de Jesus não foram reis nem sacerdotes, mas pastores no campo, durante a noite, fazendo o trabalho de sempre.

Deus escolheu gente simples para receber a maior notícia da história: "hoje vos nasceu o Salvador". O Natal mostra um Deus que desce até onde estamos.

O anjo disse: "não temais". A presença de Deus não vem para assustar, mas para trazer boas novas de grande alegria, para todo o povo. Isso inclui você.

Neste Natal, lembre-se: você não precisa subir até Deus para ser amado por Ele. Ele já veio até você em Jesus.$t$,
 $t$Jesus, obrigado por ter vindo até nós.

Tu entraste na nossa história para nos salvar. Enche a minha casa da alegria do Teu nascimento.

Que eu leve essa boa notícia a alguém nestes dias.

Em Teu nome, amém.$t$,
 'publicado', true);

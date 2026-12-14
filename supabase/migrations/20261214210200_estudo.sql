-- =====================================================================
-- IEQ Tulipas — 0003 estudo: faculdade, turmas, progresso, quizzes,
-- jogos, game show, Bíblia, planos, devocionais/esboços, kids, arquivos
-- =====================================================================

-- ---------------------------------------------------------------------
-- Faculdade: trilha → curso → módulo → aula
-- ---------------------------------------------------------------------
create table public.trilhas (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  titulo     text not null,
  categoria  text not null check (categoria in ('novos_membros', 'grupos', 'temas_biblicos', 'comunidade')),
  descricao  text,
  nivel      text,
  grupo_id   uuid references public.grupos (id) on delete set null,  -- trilha de formação de um grupo
  capa_url   text,
  ordem      int not null default 0,
  status     public.status_publicacao not null default 'rascunho',
  demo       boolean not null default false
);
alter table public.trilhas enable row level security;
create index trilhas_categoria_idx on public.trilhas (categoria, ordem);

create table public.cursos (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  trilha_id          uuid references public.trilhas (id) on delete set null,
  titulo             text not null,
  subtitulo          text,
  descricao          text,
  categoria_comunidade text check (categoria_comunidade in ('ingles', 'informatica', 'inclusao_digital', 'photoshop', 'criatividade', 'trabalho', 'cidadania', 'vida_pratica', 'saude')),
  instrutor_nome     text,
  formato            text not null default 'sob_demanda' check (formato in ('sob_demanda', 'presencial', 'hibrido')),
  carga_horaria_min  int,
  pre_requisitos     text,
  pre_requisito_ids  uuid[] not null default '{}',
  materiais          jsonb not null default '[]',
  criterio_conclusao text not null default 'todas_aulas' check (criterio_conclusao in ('todas_aulas', 'aulas_e_quiz', 'presenca')),
  emite_comprovante  boolean not null default false,
  destaque_home      boolean not null default false,
  capa_url           text,
  ordem              int not null default 0,
  status             public.status_publicacao not null default 'rascunho',
  publicar_em        timestamptz,
  demo               boolean not null default false,
  atualizado_em      timestamptz not null default now()
);
alter table public.cursos enable row level security;
create trigger cursos_atualizado before update on public.cursos for each row execute function public.tocar_atualizado_em();
create index cursos_trilha_idx on public.cursos (trilha_id, ordem);

create table public.modulos (
  id       uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos (id) on delete cascade,
  titulo   text not null,
  ordem    int not null default 0
);
alter table public.modulos enable row level security;
create index modulos_curso_idx on public.modulos (curso_id, ordem);

create table public.aulas (
  id             uuid primary key default gen_random_uuid(),
  modulo_id      uuid not null references public.modulos (id) on delete cascade,
  curso_id       uuid not null references public.cursos (id) on delete cascade,
  slug           text not null,
  titulo         text not null,
  midia_provedor text check (midia_provedor in ('youtube', 'vimeo', 'arquivo', 'spotify', 'outro')),
  midia_id       text,
  midia_url      text,
  texto          text,
  materiais      jsonb not null default '[]',
  referencias    text[] not null default '{}',
  atividade      text,
  duracao_seg    int,
  aberta         boolean not null default false,  -- prévia sem inscrição
  ordem          int not null default 0,
  unique (curso_id, slug)
);
alter table public.aulas enable row level security;
create index aulas_modulo_idx on public.aulas (modulo_id, ordem);

create table public.turmas (
  id           uuid primary key default gen_random_uuid(),
  curso_id     uuid not null references public.cursos (id) on delete cascade,
  nome         text not null,
  instrutor_id uuid references auth.users (id) on delete set null,
  formato      text not null default 'presencial' check (formato in ('presencial', 'hibrido', 'online')),
  local        text,
  inicio       timestamptz,
  fim          timestamptz,
  encontros    jsonb not null default '[]',  -- [{inicio, fim}]
  vagas        int check (vagas is null or vagas >= 0),
  inscricao_aberta boolean not null default true,
  status       public.status_publicacao not null default 'rascunho',
  demo         boolean not null default false
);
alter table public.turmas enable row level security;
create index turmas_curso_idx on public.turmas (curso_id);
create index turmas_instrutor_idx on public.turmas (instrutor_id);
alter table public.inscricoes add constraint inscricoes_turma_fk foreign key (turma_id) references public.turmas (id) on delete cascade;

create table public.matriculas (
  curso_id      uuid not null references public.cursos (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concluido_em  timestamptz,
  criado_em     timestamptz not null default now(),
  primary key (curso_id, user_id)
);
alter table public.matriculas enable row level security;
create index matriculas_user_idx on public.matriculas (user_id);

create table public.progresso_aulas (
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  aula_id       uuid not null references public.aulas (id) on delete cascade,
  curso_id      uuid not null references public.cursos (id) on delete cascade,
  concluida     boolean not null default false,
  posicao_seg   int not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, aula_id)
);
alter table public.progresso_aulas enable row level security;
create trigger progresso_atualizado before update on public.progresso_aulas for each row execute function public.tocar_atualizado_em();
create index progresso_user_curso_idx on public.progresso_aulas (user_id, curso_id, atualizado_em desc);

create table public.presencas (
  turma_id  uuid not null references public.turmas (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  data      date not null,
  presente  boolean not null default true,
  registrado_por uuid references auth.users (id) on delete set null,
  primary key (turma_id, user_id, data)
);
alter table public.presencas enable row level security;

create function public.e_instrutor_da_turma(p_turma uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.turmas where id = p_turma and instrutor_id = (select auth.uid()));
$$;
create function public.matriculado(p_curso uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.matriculas where curso_id = p_curso and user_id = (select auth.uid()))
      or exists (select 1 from public.inscricoes i join public.turmas t on t.id = i.turma_id
                 where t.curso_id = p_curso and i.user_id = (select auth.uid()) and i.status = 'confirmada');
$$;

create policy "trilhas: público" on public.trilhas for select using (public.visivel(status, null) or public.e_equipe());
create policy "trilhas: editor" on public.trilhas for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "cursos: catálogo público" on public.cursos for select using (public.visivel(status, publicar_em) or public.e_equipe());
create policy "cursos: editor" on public.cursos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "modulos: público" on public.modulos for select using (
  exists (select 1 from public.cursos c where c.id = curso_id and public.visivel(c.status, c.publicar_em)) or public.e_equipe());
create policy "modulos: editor" on public.modulos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
-- Lista de aulas é pública (títulos); o conteúdo fica protegido pela função abaixo
create policy "aulas: lista pública" on public.aulas for select using (
  exists (select 1 from public.cursos c where c.id = curso_id and public.visivel(c.status, c.publicar_em)) or public.e_equipe());
create policy "aulas: editor" on public.aulas for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
revoke select on public.aulas from anon, authenticated;
grant select (id, modulo_id, curso_id, slug, titulo, duracao_seg, aberta, ordem, midia_provedor) on public.aulas to anon, authenticated;

-- Conteúdo da aula: aberto, matriculado ou equipe
create function public.conteudo_aula(p_aula uuid)
returns table (id uuid, titulo text, midia_provedor text, midia_id text, midia_url text, texto text,
               materiais jsonb, referencias text[], atividade text, duracao_seg int)
language sql stable security definer set search_path = '' as $$
  select a.id, a.titulo, a.midia_provedor, a.midia_id, a.midia_url, a.texto, a.materiais, a.referencias, a.atividade, a.duracao_seg
  from public.aulas a join public.cursos c on c.id = a.curso_id
  where a.id = p_aula
    and (public.e_equipe() or (public.visivel(c.status, c.publicar_em) and (a.aberta or public.matriculado(a.curso_id))));
$$;

create policy "turmas: público" on public.turmas for select using (public.visivel(status, null) or public.e_equipe() or instrutor_id = (select auth.uid()));
create policy "turmas: editor" on public.turmas for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "turmas: instrutor edita as suas" on public.turmas for update to authenticated using (instrutor_id = (select auth.uid())) with check (instrutor_id = (select auth.uid()));
create policy "inscricoes: instrutor vê sua turma" on public.inscricoes for select to authenticated using (turma_id is not null and public.e_instrutor_da_turma(turma_id));

create policy "matriculas: dono" on public.matriculas for select to authenticated using (user_id = (select auth.uid()) or public.e_equipe());
create policy "matriculas: dono se matricula" on public.matriculas for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (select 1 from public.cursos c where c.id = curso_id and c.formato = 'sob_demanda' and public.visivel(c.status, c.publicar_em)));

create policy "progresso: dono" on public.progresso_aulas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and public.matriculado(curso_id));

create policy "presencas: instrutor da turma ou equipe" on public.presencas for all to authenticated
  using (public.e_instrutor_da_turma(turma_id) or public.tem_papel('editor'))
  with check (public.e_instrutor_da_turma(turma_id) or public.tem_papel('editor'));
create policy "presencas: aluno vê a sua" on public.presencas for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Inscrição atômica: última vaga concedida uma vez, reenvio não duplica
-- ---------------------------------------------------------------------
create function public.inscrever(p_evento uuid default null, p_turma uuid default null, p_chave text default null)
returns public.inscricoes language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_vagas int;
  v_aberta boolean;
  v_ocupadas int;
  v_status public.status_inscricao;
  v_insc public.inscricoes;
begin
  if v_user is null then
    raise exception 'Entre na sua conta para se inscrever' using errcode = '42501';
  end if;
  if (p_evento is null) = (p_turma is null) then
    raise exception 'Informe um evento ou uma turma';
  end if;

  -- Reenvio com a mesma chave devolve a mesma inscrição
  if p_chave is not null then
    select * into v_insc from public.inscricoes where chave_idempotencia = p_chave and user_id = v_user;
    if found then return v_insc; end if;
  end if;

  -- Trava a linha do evento/turma: inscrições concorrentes entram em fila
  if p_evento is not null then
    select vagas, inscricao_aberta into v_vagas, v_aberta from public.eventos
      where id = p_evento and public.visivel(status, publicar_em) for update;
  else
    select vagas, inscricao_aberta into v_vagas, v_aberta from public.turmas
      where id = p_turma and public.visivel(status, null) for update;
  end if;
  if not found then raise exception 'Inscrição não encontrada'; end if;
  if not v_aberta then raise exception 'Inscrições encerradas'; end if;

  -- Já inscrito? devolve. Cancelado antes? reaproveita a linha.
  select * into v_insc from public.inscricoes
    where user_id = v_user
      and ((p_evento is not null and evento_id = p_evento) or (p_turma is not null and turma_id = p_turma));
  if v_insc.id is not null and v_insc.status <> 'cancelada' then return v_insc; end if;

  select count(*) into v_ocupadas from public.inscricoes
    where status = 'confirmada'
      and ((p_evento is not null and evento_id = p_evento) or (p_turma is not null and turma_id = p_turma));
  v_status := case when v_vagas is null or v_ocupadas < v_vagas then 'confirmada' else 'espera' end;

  if v_insc.id is not null then
    update public.inscricoes set status = v_status, chave_idempotencia = coalesce(p_chave, chave_idempotencia)
      where id = v_insc.id returning * into v_insc;
  else
    insert into public.inscricoes (evento_id, turma_id, user_id, status, chave_idempotencia)
      values (p_evento, p_turma, v_user, v_status, p_chave) returning * into v_insc;
  end if;
  return v_insc;
end $$;
revoke execute on function public.inscrever from anon;

-- Cancelar e promover o primeiro da lista de espera
create function public.cancelar_inscricao(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.inscricoes;
begin
  select * into v from public.inscricoes where id = p_id and (user_id = (select auth.uid()) or public.tem_papel('editor')) for update;
  if not found then raise exception 'Inscrição não encontrada'; end if;
  update public.inscricoes set status = 'cancelada' where id = p_id;
  if v.status = 'confirmada' then
    update public.inscricoes set status = 'confirmada'
    where id = (select id from public.inscricoes
                where status = 'espera' and evento_id is not distinct from v.evento_id and turma_id is not distinct from v.turma_id
                order by criado_em limit 1 for update skip locked);
  end if;
end $$;
revoke execute on function public.cancelar_inscricao from anon;

-- ---------------------------------------------------------------------
-- Quizzes (resposta certa nunca vai ao navegador antes de responder)
-- ---------------------------------------------------------------------
create table public.quizzes (
  id          uuid primary key default gen_random_uuid(),
  titulo      text not null,
  descricao   text,
  pregacao_id uuid references public.pregacoes (id) on delete set null,
  aula_id     uuid references public.aulas (id) on delete set null,
  semana      date,
  status      public.status_publicacao not null default 'rascunho',
  demo        boolean not null default false
);
alter table public.quizzes enable row level security;

create table public.quiz_perguntas (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     uuid not null references public.quizzes (id) on delete cascade,
  enunciado   text not null,
  opcoes      jsonb not null,     -- ["A", "B", "C", "D"]
  correta     smallint not null,
  explicacao  text,
  referencia  text,
  ordem       int not null default 0
);
alter table public.quiz_perguntas enable row level security;
create index quiz_perguntas_idx on public.quiz_perguntas (quiz_id, ordem);
revoke select on public.quiz_perguntas from anon, authenticated;
grant select (id, quiz_id, enunciado, opcoes, ordem) on public.quiz_perguntas to anon, authenticated;

create table public.quiz_tentativas (
  id        uuid primary key default gen_random_uuid(),
  quiz_id   uuid not null references public.quizzes (id) on delete cascade,
  user_id   uuid not null references auth.users (id) on delete cascade,
  acertos   int not null,
  total     int not null,
  criado_em timestamptz not null default now()
);
alter table public.quiz_tentativas enable row level security;

create policy "quizzes: público" on public.quizzes for select using (public.visivel(status, null) or public.e_equipe());
create policy "quizzes: editor" on public.quizzes for all to authenticated using (public.tem_papel('editor') or public.tem_papel('instrutor')) with check (public.tem_papel('editor') or public.tem_papel('instrutor'));
create policy "quiz_perguntas: público" on public.quiz_perguntas for select using (
  exists (select 1 from public.quizzes q where q.id = quiz_id and public.visivel(q.status, null)) or public.e_equipe());
create policy "quiz_perguntas: editor" on public.quiz_perguntas for all to authenticated using (public.tem_papel('editor') or public.tem_papel('instrutor')) with check (public.tem_papel('editor') or public.tem_papel('instrutor'));
create policy "tentativas: dono" on public.quiz_tentativas for select to authenticated using (user_id = (select auth.uid()));

-- Corrige no servidor e devolve explicações
create function public.corrigir_quiz(p_quiz uuid, p_respostas jsonb)  -- {"<pergunta_id>": indice}
returns table (pergunta_id uuid, acertou boolean, correta smallint, explicacao text, referencia text)
language plpgsql security definer set search_path = '' as $$
declare v_acertos int; v_total int;
begin
  if not exists (select 1 from public.quizzes q where q.id = p_quiz and public.visivel(q.status, null)) then
    raise exception 'Quiz indisponível';
  end if;
  return query
    select p.id, (p_respostas ->> p.id::text)::smallint = p.correta, p.correta, p.explicacao, p.referencia
    from public.quiz_perguntas p where p.quiz_id = p_quiz order by p.ordem;
  if (select auth.uid()) is not null then
    select count(*) filter (where (p_respostas ->> p.id::text)::smallint = p.correta), count(*)
      into v_acertos, v_total from public.quiz_perguntas p where p.quiz_id = p_quiz;
    insert into public.quiz_tentativas (quiz_id, user_id, acertos, total) values (p_quiz, (select auth.uid()), v_acertos, v_total);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Arcade: placar com pontuação validada no servidor
-- ---------------------------------------------------------------------
create table public.jogos_placar (
  id        uuid primary key default gen_random_uuid(),
  jogo      text not null check (jogo in ('memoria_biblica', 'linha_do_tempo', 'quem_sou_eu', 'corrida_dos_livros', 'pergunta_da_semana')),
  user_id   uuid not null references auth.users (id) on delete cascade,
  pontos    int not null check (pontos >= 0),
  no_ranking boolean not null default false,
  criado_em timestamptz not null default now()
);
alter table public.jogos_placar enable row level security;
create index jogos_placar_ranking_idx on public.jogos_placar (jogo, pontos desc) where no_ranking;
create policy "placar: dono vê o seu" on public.jogos_placar for select to authenticated using (user_id = (select auth.uid()));

-- Ranking opcional: só apelido, nunca nome
create function public.ranking(p_jogo text, p_limite int default 20)
returns table (apelido text, recorde int)
language sql stable security definer set search_path = '' as $$
  select coalesce(pf.apelido, 'Jogador'), max(j.pontos)
  from public.jogos_placar j join public.perfis pf on pf.id = j.user_id
  where j.jogo = p_jogo and j.no_ranking and pf.apelido is not null
  group by pf.id, pf.apelido order by 2 desc limit least(p_limite, 100);
$$;

-- Registro de pontos: limite por partida e intervalo mínimo entre envios
create function public.registrar_pontuacao(p_jogo text, p_pontos int, p_ranking boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare v_max int := case p_jogo when 'memoria_biblica' then 1000 when 'linha_do_tempo' then 1000 else 500 end;
begin
  if (select auth.uid()) is null then raise exception 'Entre para salvar seu recorde'; end if;
  if p_pontos < 0 or p_pontos > v_max then raise exception 'Pontuação inválida'; end if;
  if exists (select 1 from public.jogos_placar where user_id = (select auth.uid()) and jogo = p_jogo and criado_em > now() - interval '20 seconds') then
    raise exception 'Aguarde um pouco antes de enviar outra partida';
  end if;
  insert into public.jogos_placar (jogo, user_id, pontos, no_ranking) values (p_jogo, (select auth.uid()), p_pontos, p_ranking);
end $$;
revoke execute on function public.registrar_pontuacao from anon;

-- ---------------------------------------------------------------------
-- Game show (anfitrião projeta; participantes entram por código)
-- ---------------------------------------------------------------------
create table public.game_show_salas (
  id             uuid primary key default gen_random_uuid(),
  codigo         text not null unique default upper(substr(md5(random()::text), 1, 6)),
  quiz_id        uuid not null references public.quizzes (id) on delete cascade,
  anfitriao_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  estado         text not null default 'aguardando' check (estado in ('aguardando', 'pergunta', 'placar', 'pausada', 'encerrada')),
  pergunta_atual int not null default 0,
  pergunta_inicio timestamptz,
  criado_em      timestamptz not null default now()
);
alter table public.game_show_salas enable row level security;

create table public.game_show_jogadores (
  id        uuid primary key default gen_random_uuid(),
  sala_id   uuid not null references public.game_show_salas (id) on delete cascade,
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  apelido   text not null check (char_length(apelido) between 1 and 20),
  pontos    int not null default 0,
  unique (sala_id, user_id)
);
alter table public.game_show_jogadores enable row level security;

create table public.game_show_respostas (
  sala_id    uuid not null references public.game_show_salas (id) on delete cascade,
  jogador_id uuid not null references public.game_show_jogadores (id) on delete cascade,
  pergunta   int not null,
  opcao      smallint not null,
  correta    boolean not null,
  criado_em  timestamptz not null default now(),
  primary key (sala_id, jogador_id, pergunta)
);
alter table public.game_show_respostas enable row level security;

create function public.na_sala(p_sala uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.game_show_jogadores where sala_id = p_sala and user_id = (select auth.uid()))
      or exists (select 1 from public.game_show_salas where id = p_sala and anfitriao_id = (select auth.uid()));
$$;

create policy "salas: participantes leem" on public.game_show_salas for select to authenticated using (public.na_sala(id));
create policy "salas: equipe cria" on public.game_show_salas for insert to authenticated with check (anfitriao_id = (select auth.uid()) and (public.tem_papel('instrutor') or public.tem_papel('editor') or public.tem_papel('lider')));
create policy "salas: anfitrião controla" on public.game_show_salas for update to authenticated using (anfitriao_id = (select auth.uid()));
create policy "jogadores: sala lê" on public.game_show_jogadores for select to authenticated using (public.na_sala(sala_id));
create policy "respostas: anfitrião lê" on public.game_show_respostas for select to authenticated using (
  exists (select 1 from public.game_show_salas s where s.id = sala_id and s.anfitriao_id = (select auth.uid())));

create function public.entrar_na_sala(p_codigo text, p_apelido text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_sala uuid; v_jog uuid;
begin
  select id into v_sala from public.game_show_salas where codigo = upper(p_codigo) and estado <> 'encerrada';
  if not found then raise exception 'Código inválido ou sala encerrada'; end if;
  insert into public.game_show_jogadores (sala_id, user_id, apelido) values (v_sala, (select auth.uid()), p_apelido)
  on conflict (sala_id, user_id) do update set apelido = excluded.apelido returning id into v_jog;
  return v_sala;
end $$;
revoke execute on function public.entrar_na_sala from anon;

create function public.responder_game_show(p_sala uuid, p_opcao smallint) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_sala public.game_show_salas; v_jog uuid; v_correta smallint; v_ok boolean;
begin
  select * into v_sala from public.game_show_salas where id = p_sala;
  if v_sala.estado <> 'pergunta' then raise exception 'Aguarde a próxima pergunta'; end if;
  select id into v_jog from public.game_show_jogadores where sala_id = p_sala and user_id = (select auth.uid());
  if v_jog is null then raise exception 'Entre na sala primeiro'; end if;
  select correta into v_correta from public.quiz_perguntas where quiz_id = v_sala.quiz_id order by ordem offset v_sala.pergunta_atual limit 1;
  v_ok := p_opcao = v_correta;
  insert into public.game_show_respostas (sala_id, jogador_id, pergunta, opcao, correta)
  values (p_sala, v_jog, v_sala.pergunta_atual, p_opcao, v_ok) on conflict do nothing;
  if found and v_ok then
    update public.game_show_jogadores set pontos = pontos + greatest(100, 1000 - (extract(epoch from now() - v_sala.pergunta_inicio)::int * 30))
    where id = v_jog;
  end if;
  return v_ok;
end $$;
revoke execute on function public.responder_game_show from anon;

-- ---------------------------------------------------------------------
-- Bíblia (versões licenciadas), favoritos e planos de leitura
-- ---------------------------------------------------------------------
create table public.biblia_versoes (
  sigla          text primary key,
  nome           text not null,
  idioma         text not null default 'pt-BR',
  fornecedor     text,
  fornecedor_id  text,
  licenca_status text not null default 'pendente' check (licenca_status in ('pendente', 'verificada', 'recusada')),
  atribuicao     text,
  restricoes     text,
  ativa          boolean not null default false,
  ordem          int not null default 0
);
alter table public.biblia_versoes enable row level security;
create policy "versoes: ativas públicas" on public.biblia_versoes for select using (ativa or public.e_equipe());
create policy "versoes: admin" on public.biblia_versoes for all to authenticated using (public.tem_papel('admin')) with check (public.tem_papel('admin'));

create table public.biblia_favoritos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  referencia text not null,
  versao     text,
  nota       text,
  criado_em  timestamptz not null default now(),
  unique (user_id, referencia, versao)
);
alter table public.biblia_favoritos enable row level security;
create policy "favoritos: dono" on public.biblia_favoritos for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.planos_leitura (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  titulo    text not null,
  descricao text,
  tema      text,
  livro     text,
  dias      int not null check (dias > 0),
  capa_url  text,
  ordem     int not null default 0,
  status    public.status_publicacao not null default 'rascunho',
  demo      boolean not null default false
);
alter table public.planos_leitura enable row level security;

create table public.plano_dias (
  plano_id  uuid not null references public.planos_leitura (id) on delete cascade,
  dia       int not null,
  leituras  text[] not null,
  reflexao  text,
  primary key (plano_id, dia)
);
alter table public.plano_dias enable row level security;

create table public.plano_inscricoes (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id    uuid not null references public.planos_leitura (id) on delete cascade,
  iniciado_em date not null default current_date,
  lembrete    boolean not null default false,
  lembrete_hora time,
  primary key (user_id, plano_id)
);
alter table public.plano_inscricoes enable row level security;

create table public.plano_progresso (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id     uuid not null references public.planos_leitura (id) on delete cascade,
  dia          int not null,
  concluido_em timestamptz not null default now(),
  primary key (user_id, plano_id, dia)
);
alter table public.plano_progresso enable row level security;

create policy "planos: público" on public.planos_leitura for select using (public.visivel(status, null) or public.e_equipe());
create policy "planos: editor" on public.planos_leitura for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "plano_dias: público" on public.plano_dias for select using (
  exists (select 1 from public.planos_leitura p where p.id = plano_id and public.visivel(p.status, null)) or public.e_equipe());
create policy "plano_dias: editor" on public.plano_dias for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "plano_inscricoes: dono" on public.plano_inscricoes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "plano_progresso: dono" on public.plano_progresso for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Meus devocionais e esboços (somente o dono, inclusive por link direto)
-- ---------------------------------------------------------------------
create table public.documentos (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo          text not null check (tipo in ('devocional', 'esboco')),
  modelo        text check (modelo in ('livre', 'conversa', 'grupo', 'pregacao')),
  titulo        text not null default 'Sem título',
  conteudo      jsonb not null default '{}',
  pregacao_id   uuid references public.pregacoes (id) on delete set null,
  versao        int not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.documentos enable row level security;
create trigger documentos_atualizado before update on public.documentos for each row execute function public.tocar_atualizado_em();
create index documentos_user_idx on public.documentos (user_id, atualizado_em desc);
create policy "documentos: somente o dono" on public.documentos for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Área Kids (conteúdo aprovado; sem cadastro de criança)
-- ---------------------------------------------------------------------
create table public.kids_conteudos (
  id        uuid primary key default gen_random_uuid(),
  tipo      text not null check (tipo in ('historia', 'video', 'musica', 'jogo')),
  titulo    text not null,
  descricao text,
  capa_url  text,
  midia_provedor text,
  midia_id  text,
  midia_url text,
  ordem     int not null default 0,
  status    public.status_publicacao not null default 'rascunho',
  demo      boolean not null default false
);
alter table public.kids_conteudos enable row level security;
create policy "kids: público" on public.kids_conteudos for select using (public.visivel(status, null) or public.e_equipe());
create policy "kids: editor" on public.kids_conteudos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- ---------------------------------------------------------------------
-- Arquivos (Storage)
--   publico/  → fotos e artes do site (leitura livre, escrita da equipe)
--   grupos/<grupo_id>/... → somente integrantes do grupo e equipe
--   pessoal/<user_id>/... → somente o dono
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('publico', 'publico', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']),
  ('grupos', 'grupos', false, 20971520, null),
  ('pessoal', 'pessoal', false, 10485760, null)
on conflict (id) do nothing;

create policy "publico: equipe envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and public.tem_papel('editor'));
create policy "publico: equipe altera" on storage.objects for update to authenticated
  using (bucket_id = 'publico' and public.tem_papel('editor'));
create policy "publico: equipe apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'publico' and public.tem_papel('editor'));

create policy "grupos: integrantes leem" on storage.objects for select to authenticated
  using (bucket_id = 'grupos' and (public.e_equipe() or public.e_membro_do_grupo(((storage.foldername(name))[1])::uuid)));
create policy "grupos: líderes enviam" on storage.objects for insert to authenticated
  with check (bucket_id = 'grupos' and (public.tem_papel('editor') or public.e_lider_do_grupo(((storage.foldername(name))[1])::uuid)));
create policy "grupos: líderes apagam" on storage.objects for delete to authenticated
  using (bucket_id = 'grupos' and (public.tem_papel('editor') or public.e_lider_do_grupo(((storage.foldername(name))[1])::uuid)));

create policy "pessoal: dono" on storage.objects for all to authenticated
  using (bucket_id = 'pessoal' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'pessoal' and (storage.foldername(name))[1] = (select auth.uid())::text);

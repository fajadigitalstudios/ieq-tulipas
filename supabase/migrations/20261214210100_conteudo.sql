-- =====================================================================
-- IEQ Tulipas — 0002 conteúdo: pastores, história, grupos, agenda,
-- inscrições, pregações, louvores, orações, testemunhos, moderação, traduções
-- =====================================================================

-- Regra de visibilidade usada em quase todo conteúdo público
create function public.visivel(p_status public.status_publicacao, p_publicar_em timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select p_status = 'publicado' and (p_publicar_em is null or p_publicar_em <= now());
$$;

-- ---------------------------------------------------------------------
-- Pastores
-- ---------------------------------------------------------------------
create table public.pastores (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  funcao        text not null,
  bio           text,
  trajetoria    text,
  foto_url      text,
  instagram     text,
  ordem         int not null default 0,
  status        public.status_publicacao not null default 'rascunho',
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now()
);
alter table public.pastores enable row level security;
create trigger pastores_atualizado before update on public.pastores for each row execute function public.tocar_atualizado_em();
create policy "pastores: público" on public.pastores for select using (public.visivel(status, null) or public.e_equipe());
create policy "pastores: editor" on public.pastores for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- ---------------------------------------------------------------------
-- História em 5 níveis + marcos da linha do tempo
-- ---------------------------------------------------------------------
create type public.nivel_historia as enum ('local', 'regional', 'estadual', 'nacional', 'mundial');

create table public.historia_niveis (
  nivel         public.nivel_historia primary key,
  ordem         int not null,
  titulo        text not null,
  subtitulo     text,
  introducao    text,
  capa_url      text,
  fontes        jsonb not null default '[]',  -- [{titulo, url}]
  status        public.status_publicacao not null default 'rascunho',
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now()
);
alter table public.historia_niveis enable row level security;
create trigger historia_niveis_atualizado before update on public.historia_niveis for each row execute function public.tocar_atualizado_em();

create table public.historia_marcos (
  id        uuid primary key default gen_random_uuid(),
  nivel     public.nivel_historia not null references public.historia_niveis (nivel) on delete cascade,
  ano       int,
  data_texto text,
  titulo    text not null,
  texto     text,
  foto_url  text,
  fonte     text,
  ordem     int not null default 0
);
alter table public.historia_marcos enable row level security;
create index historia_marcos_nivel_idx on public.historia_marcos (nivel, ordem);

create policy "historia: público" on public.historia_niveis for select using (public.visivel(status, null) or public.e_equipe());
create policy "historia: editor" on public.historia_niveis for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "marcos: público" on public.historia_marcos for select using (
  exists (select 1 from public.historia_niveis n where n.nivel = historia_marcos.nivel and public.visivel(n.status, null)) or public.e_equipe());
create policy "marcos: editor" on public.historia_marcos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- ---------------------------------------------------------------------
-- Grupos missionários e ministérios
-- ---------------------------------------------------------------------
create table public.grupos (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  nome          text not null,
  tipo          text not null default 'ministerio' check (tipo in ('ministerio', 'grupo_missionario')),
  proposito     text,
  historia      text,
  publico       text[] not null default '{}',   -- ex.: {jovens, mulheres, casais, criancas, todos}
  interesses    text[] not null default '{}',   -- ex.: {louvor, missoes, danca, acao_social}
  dia_semana    smallint check (dia_semana between 0 and 6),
  horario       text,
  local         text,
  atividades    text[] not null default '{}',
  foto_url      text,
  galeria       jsonb not null default '[]',
  ordem         int not null default 0,
  status        public.status_publicacao not null default 'rascunho',
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now()
);
alter table public.grupos enable row level security;
create trigger grupos_atualizado before update on public.grupos for each row execute function public.tocar_atualizado_em();
create index grupos_publico_idx on public.grupos using gin (publico);
create index grupos_interesses_idx on public.grupos using gin (interesses);

create table public.grupo_lideres (
  id        uuid primary key default gen_random_uuid(),
  grupo_id  uuid not null references public.grupos (id) on delete cascade,
  user_id   uuid references auth.users (id) on delete set null,
  nome      text not null,
  funcao    text,
  foto_url  text,
  autorizado boolean not null default false,  -- autorização individual para publicar nome/foto
  ordem     int not null default 0
);
alter table public.grupo_lideres enable row level security;
create index grupo_lideres_grupo_idx on public.grupo_lideres (grupo_id);

create table public.grupo_membros (
  grupo_id   uuid not null references public.grupos (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  funcao     text not null default 'integrante' check (funcao in ('lider', 'integrante')),
  historia   text,
  bio_autorizada boolean not null default false,
  status     text not null default 'ativo' check (status in ('pendente', 'ativo', 'saiu')),
  criado_em  timestamptz not null default now(),
  primary key (grupo_id, user_id)
);
alter table public.grupo_membros enable row level security;
create index grupo_membros_user_idx on public.grupo_membros (user_id);

create table public.grupo_interesses (
  id        uuid primary key default gen_random_uuid(),
  grupo_id  uuid not null references public.grupos (id) on delete cascade,
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mensagem  text check (char_length(mensagem) <= 1000),
  contato   text check (char_length(contato) <= 200),
  atendido  boolean not null default false,
  criado_em timestamptz not null default now(),
  unique (grupo_id, user_id)
);
alter table public.grupo_interesses enable row level security;

-- É líder ativo deste grupo?
create function public.e_lider_do_grupo(p_grupo uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grupo_membros
    where grupo_id = p_grupo and user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo');
$$;
create function public.e_membro_do_grupo(p_grupo uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grupo_membros
    where grupo_id = p_grupo and user_id = (select auth.uid()) and status = 'ativo');
$$;

create policy "grupos: público" on public.grupos for select using (public.visivel(status, null) or public.e_equipe());
create policy "grupos: editor" on public.grupos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "grupos: líder edita o seu" on public.grupos for update to authenticated using (public.e_lider_do_grupo(id)) with check (public.e_lider_do_grupo(id));

create policy "lideres: autorizados públicos" on public.grupo_lideres for select using (autorizado or public.e_equipe() or public.e_membro_do_grupo(grupo_id));
create policy "lideres: editor" on public.grupo_lideres for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

create policy "membros: área interna" on public.grupo_membros for select to authenticated
  using (user_id = (select auth.uid()) or public.e_membro_do_grupo(grupo_id) or public.e_equipe());
create policy "membros: dono edita sua história" on public.grupo_membros for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "membros: líder ou editor gerencia" on public.grupo_membros for all to authenticated
  using (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor'))
  with check (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor'));

create policy "interesse: pessoa envia" on public.grupo_interesses for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "interesse: pessoa, líder e equipe leem" on public.grupo_interesses for select to authenticated
  using (user_id = (select auth.uid()) or public.e_lider_do_grupo(grupo_id) or public.e_equipe());
create policy "interesse: líder ou equipe atende" on public.grupo_interesses for update to authenticated
  using (public.e_lider_do_grupo(grupo_id) or public.e_equipe());

-- ---------------------------------------------------------------------
-- Agenda e inscrições (vagas concorrentes + idempotência)
-- ---------------------------------------------------------------------
create table public.eventos (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  titulo        text not null,
  descricao     text,
  tipo          text not null default 'culto' check (tipo in ('culto', 'encontro', 'acao_social', 'oficina', 'lancamento_curso', 'estreia', 'outro')),
  inicio        timestamptz not null,
  fim           timestamptz,
  fuso          text not null default 'America/Sao_Paulo',
  local         text,
  link_online   text,
  imagem_url    text,
  grupo_id      uuid references public.grupos (id) on delete set null,
  vagas         int check (vagas is null or vagas >= 0),
  inscricao_aberta boolean not null default false,
  ao_vivo_url   text,
  gravacao_url  text,
  status        public.status_publicacao not null default 'rascunho',
  publicar_em   timestamptz,
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now()
);
alter table public.eventos enable row level security;
create trigger eventos_atualizado before update on public.eventos for each row execute function public.tocar_atualizado_em();
create index eventos_inicio_idx on public.eventos (inicio) where status = 'publicado';

create policy "eventos: público" on public.eventos for select using (public.visivel(status, publicar_em) or public.e_equipe());
create policy "eventos: editor" on public.eventos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

create type public.status_inscricao as enum ('confirmada', 'espera', 'cancelada');

-- Turmas são criadas na migração de estudo; a FK é adicionada lá.
create table public.inscricoes (
  id                 uuid primary key default gen_random_uuid(),
  evento_id          uuid references public.eventos (id) on delete cascade,
  turma_id           uuid,
  user_id            uuid not null references auth.users (id) on delete cascade,
  status             public.status_inscricao not null,
  chave_idempotencia text unique,
  presente           boolean,
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now(),
  check ((evento_id is null) <> (turma_id is null))
);
alter table public.inscricoes enable row level security;
create trigger inscricoes_atualizado before update on public.inscricoes for each row execute function public.tocar_atualizado_em();
create unique index inscricoes_evento_user_uq on public.inscricoes (evento_id, user_id) where evento_id is not null;
create unique index inscricoes_turma_user_uq on public.inscricoes (turma_id, user_id) where turma_id is not null;
create index inscricoes_user_idx on public.inscricoes (user_id);

create policy "inscricoes: dono ou equipe lê" on public.inscricoes for select to authenticated
  using (user_id = (select auth.uid()) or public.e_equipe());
-- Escrita só pelas funções abaixo (sem policy de insert/update para clientes)

-- ---------------------------------------------------------------------
-- Moderação: orações e testemunhos
-- ---------------------------------------------------------------------
create table public.oracoes (
  id            uuid primary key default gen_random_uuid(),
  autor_id      uuid default auth.uid() references auth.users (id) on delete set null,
  anonimo       boolean not null default false,
  nome_exibicao text,
  texto         text not null check (char_length(texto) between 3 and 2000),
  visibilidade  text not null default 'equipe' check (visibilidade in ('equipe', 'publicacao')),
  status        public.status_moderacao not null default 'pendente',
  nota_moderacao text,
  oramos        int not null default 0,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.oracoes enable row level security;
create trigger oracoes_atualizado before update on public.oracoes for each row execute function public.tocar_atualizado_em();
create index oracoes_publicas_idx on public.oracoes (criado_em desc) where status = 'aprovado' and visibilidade = 'publicacao';

create table public.oracao_oramos (
  oracao_id uuid not null references public.oracoes (id) on delete cascade,
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (oracao_id, user_id)
);
alter table public.oracao_oramos enable row level security;

create table public.testemunhos (
  id            uuid primary key default gen_random_uuid(),
  autor_id      uuid default auth.uid() references auth.users (id) on delete set null,
  anonimo       boolean not null default false,
  nome_exibicao text,
  titulo        text check (char_length(titulo) <= 120),
  texto         text not null check (char_length(texto) between 10 and 5000),
  status        public.status_moderacao not null default 'pendente',
  nota_moderacao text,
  pedido_retirada boolean not null default false,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.testemunhos enable row level security;
create trigger testemunhos_atualizado before update on public.testemunhos for each row execute function public.tocar_atualizado_em();
create index testemunhos_publicos_idx on public.testemunhos (criado_em desc) where status = 'aprovado';

-- Preenche o nome exibido no envio e força status pendente
create function public.preparar_envio_moderado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.autor_id := (select auth.uid());
  new.status := 'pendente';
  if new.anonimo then
    new.nome_exibicao := 'Anônimo';
  else
    select coalesce(p.apelido, p.nome, 'Membro') into new.nome_exibicao from public.perfis p where p.id = new.autor_id;
  end if;
  return new;
end $$;
create trigger oracoes_preparar before insert on public.oracoes for each row execute function public.preparar_envio_moderado();
create trigger testemunhos_preparar before insert on public.testemunhos for each row execute function public.preparar_envio_moderado();

-- Contador "Orei por você"
create function public.contar_oramos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.oracoes set oramos = oramos + 1 where id = new.oracao_id;
  else
    update public.oracoes set oramos = greatest(oramos - 1, 0) where id = old.oracao_id;
  end if;
  return null;
end $$;
create trigger oracao_oramos_contar after insert or delete on public.oracao_oramos for each row execute function public.contar_oramos();

-- autor_id nunca é lido pelo público: grants por coluna
revoke select on public.oracoes from anon, authenticated;
grant select (id, anonimo, nome_exibicao, texto, visibilidade, status, oramos, criado_em) on public.oracoes to anon, authenticated;
revoke select on public.testemunhos from anon, authenticated;
grant select (id, anonimo, nome_exibicao, titulo, texto, status, pedido_retirada, criado_em) on public.testemunhos to anon, authenticated;
revoke update, delete on public.oracoes, public.testemunhos from anon, authenticated;

create policy "oracoes: aprovadas públicas, dono e moderação" on public.oracoes for select
  using ((status = 'aprovado' and visibilidade = 'publicacao') or autor_id = (select auth.uid()) or public.tem_papel('moderador'));
create policy "oracoes: conta envia" on public.oracoes for insert to authenticated with check (true);

create policy "oramos: lê o seu" on public.oracao_oramos for select to authenticated using (user_id = (select auth.uid()));
create policy "oramos: marca" on public.oracao_oramos for insert to authenticated with check (user_id = (select auth.uid()));
create policy "oramos: desmarca" on public.oracao_oramos for delete to authenticated using (user_id = (select auth.uid()));

create policy "testemunhos: aprovados, dono e moderação" on public.testemunhos for select
  using (status = 'aprovado' or autor_id = (select auth.uid()) or public.tem_papel('moderador'));
create policy "testemunhos: conta envia" on public.testemunhos for insert to authenticated with check (true);

create table public.moderacao_log (
  id          bigint generated always as identity primary key,
  entidade    text not null check (entidade in ('oracoes', 'testemunhos')),
  entidade_id uuid not null,
  acao        public.status_moderacao not null,
  nota        text,
  ator        uuid references auth.users (id) on delete set null,
  criado_em   timestamptz not null default now()
);
alter table public.moderacao_log enable row level security;
create index moderacao_log_entidade_idx on public.moderacao_log (entidade, entidade_id);
create policy "moderacao_log: moderação lê" on public.moderacao_log for select to authenticated using (public.tem_papel('moderador'));

-- Aprovar, devolver, rejeitar, retirar, arquivar — sempre registrado
create function public.moderar(p_entidade text, p_id uuid, p_acao public.status_moderacao, p_nota text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('moderador') then
    raise exception 'Sem permissão de moderação' using errcode = '42501';
  end if;
  if p_entidade = 'oracoes' then
    update public.oracoes set status = p_acao, nota_moderacao = p_nota where id = p_id;
  elsif p_entidade = 'testemunhos' then
    update public.testemunhos set status = p_acao, nota_moderacao = p_nota where id = p_id;
  else
    raise exception 'Entidade inválida';
  end if;
  insert into public.moderacao_log (entidade, entidade_id, acao, nota, ator)
  values (p_entidade, p_id, p_acao, p_nota, (select auth.uid()));
end $$;
revoke execute on function public.moderar from anon;

-- Autor pede retirada do testemunho
create function public.pedir_retirada_testemunho(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.testemunhos set pedido_retirada = true
  where id = p_id and autor_id = (select auth.uid());
$$;
revoke execute on function public.pedir_retirada_testemunho from anon;

-- Fila de moderação para o painel (inclui autor para a equipe)
create function public.fila_moderacao()
returns table (entidade text, id uuid, autor_id uuid, nome_exibicao text, titulo text, texto text,
               visibilidade text, status public.status_moderacao, pedido_retirada boolean, criado_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select 'oracoes', o.id, o.autor_id, o.nome_exibicao, null, o.texto, o.visibilidade, o.status, false, o.criado_em
    from public.oracoes o where public.tem_papel('moderador') and o.status in ('pendente', 'devolvido')
  union all
  select 'testemunhos', t.id, t.autor_id, t.nome_exibicao, t.titulo, t.texto, 'publicacao', t.status, t.pedido_retirada, t.criado_em
    from public.testemunhos t where public.tem_papel('moderador') and (t.status in ('pendente', 'devolvido') or t.pedido_retirada)
  order by 10;
$$;
revoke execute on function public.fila_moderacao from anon;

-- ---------------------------------------------------------------------
-- Pregações, referências ("Depois do culto") e louvores
-- ---------------------------------------------------------------------
create table public.series (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  titulo    text not null,
  descricao text,
  capa_url  text,
  status    public.status_publicacao not null default 'rascunho',
  demo      boolean not null default false,
  criado_em timestamptz not null default now()
);
alter table public.series enable row level security;
create policy "series: público" on public.series for select using (public.visivel(status, null) or public.e_equipe());
create policy "series: editor" on public.series for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

create table public.pregacoes (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  titulo             text not null,
  serie_id           uuid references public.series (id) on delete set null,
  pregador           text not null,
  data               date not null,
  temas              text[] not null default '{}',
  resumo             text,
  midia_provedor     text check (midia_provedor in ('youtube', 'vimeo', 'spotify', 'arquivo', 'outro')),
  midia_id           text,
  midia_url          text,
  orientacao         text not null default 'horizontal' check (orientacao in ('horizontal', 'vertical')),
  duracao_seg        int,
  passagem_principal text,
  pontos             text[] not null default '{}',
  transcricao        text,
  capa_url           text,
  status             public.status_publicacao not null default 'rascunho',
  publicar_em        timestamptz,
  demo               boolean not null default false,
  atualizado_em      timestamptz not null default now()
);
alter table public.pregacoes enable row level security;
create trigger pregacoes_atualizado before update on public.pregacoes for each row execute function public.tocar_atualizado_em();
create index pregacoes_data_idx on public.pregacoes (data desc) where status = 'publicado';
create index pregacoes_serie_idx on public.pregacoes (serie_id);
create index pregacoes_temas_idx on public.pregacoes using gin (temas);

create table public.pregacao_referencias (
  id          uuid primary key default gen_random_uuid(),
  pregacao_id uuid not null references public.pregacoes (id) on delete cascade,
  referencia  text not null,        -- ex.: "João 3:16"
  minuto_seg  int,
  frase       text,
  sugerida    boolean not null default false,  -- veio de transcrição, aguarda revisão
  revisada    boolean not null default true,
  ordem       int not null default 0
);
alter table public.pregacao_referencias enable row level security;
create index pregacao_referencias_idx on public.pregacao_referencias (pregacao_id, ordem);

create table public.pregacao_perguntas (
  id          uuid primary key default gen_random_uuid(),
  pregacao_id uuid not null references public.pregacoes (id) on delete cascade,
  pergunta    text not null,
  tipo        text not null default 'reflexao' check (tipo in ('reflexao', 'grupo')),
  ordem       int not null default 0
);
alter table public.pregacao_perguntas enable row level security;
create index pregacao_perguntas_idx on public.pregacao_perguntas (pregacao_id, ordem);

create policy "pregacoes: público" on public.pregacoes for select using (public.visivel(status, publicar_em) or public.e_equipe());
create policy "pregacoes: editor" on public.pregacoes for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "referencias: público" on public.pregacao_referencias for select using (
  (revisada and exists (select 1 from public.pregacoes p where p.id = pregacao_id and public.visivel(p.status, p.publicar_em))) or public.e_equipe());
create policy "referencias: editor" on public.pregacao_referencias for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "perguntas: público" on public.pregacao_perguntas for select using (
  exists (select 1 from public.pregacoes p where p.id = pregacao_id and public.visivel(p.status, p.publicar_em)) or public.e_equipe());
create policy "perguntas: editor" on public.pregacao_perguntas for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

create table public.playlists (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  titulo    text not null,
  descricao text,
  tema      text,
  capa_url  text,
  ordem     int not null default 0,
  status    public.status_publicacao not null default 'rascunho',
  demo      boolean not null default false
);
alter table public.playlists enable row level security;

create table public.playlist_itens (
  id          uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  titulo      text not null,
  artista     text,
  provedor    text not null check (provedor in ('youtube', 'spotify', 'arquivo', 'outro')),
  midia_id    text,
  url         text,
  duracao_seg int,
  ordem       int not null default 0
);
alter table public.playlist_itens enable row level security;
create index playlist_itens_idx on public.playlist_itens (playlist_id, ordem);

create policy "playlists: público" on public.playlists for select using (public.visivel(status, null) or public.e_equipe());
create policy "playlists: editor" on public.playlists for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "playlist_itens: público" on public.playlist_itens for select using (
  exists (select 1 from public.playlists p where p.id = playlist_id and public.visivel(p.status, null)) or public.e_equipe());
create policy "playlist_itens: editor" on public.playlist_itens for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- ---------------------------------------------------------------------
-- Traduções de conteúdo editorial (cache automático + revisão humana)
-- ---------------------------------------------------------------------
create table public.traducoes (
  id          uuid primary key default gen_random_uuid(),
  entidade    text not null,
  entidade_id text not null,
  campo       text not null,
  idioma      text not null,
  texto       text not null,
  origem      text not null default 'automatica' check (origem in ('automatica', 'humana')),
  revisado    boolean not null default false,
  atualizado_em timestamptz not null default now(),
  unique (entidade, entidade_id, campo, idioma)
);
alter table public.traducoes enable row level security;
create trigger traducoes_atualizado before update on public.traducoes for each row execute function public.tocar_atualizado_em();
create policy "traducoes: público" on public.traducoes for select using (true);
create policy "traducoes: editor" on public.traducoes for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

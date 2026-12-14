-- =====================================================================
-- IEQ Tulipas — 0001 base: perfis, papéis, auditoria, configurações, páginas
-- =====================================================================

create type public.papel as enum ('admin', 'editor', 'moderador', 'instrutor', 'lider');
create type public.status_publicacao as enum ('rascunho', 'agendado', 'publicado', 'arquivado');
create type public.status_moderacao as enum ('pendente', 'aprovado', 'devolvido', 'rejeitado', 'retirado', 'arquivado');

-- Atualiza a coluna atualizado_em em qualquer tabela que a tenha
create function public.tocar_atualizado_em() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Perfis (1 por conta do Supabase Auth)
-- ---------------------------------------------------------------------
create table public.perfis (
  id            uuid primary key references auth.users (id) on delete cascade,
  nome          text,
  apelido       text check (char_length(apelido) <= 30),
  avatar_url    text,
  idioma        text not null default 'pt-BR',
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.perfis enable row level security;
create trigger perfis_atualizado before update on public.perfis
  for each row execute function public.tocar_atualizado_em();

-- Cria o perfil quando uma conta nasce (e-mail ou Google)
create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end $$;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();

-- ---------------------------------------------------------------------
-- Papéis administrativos (contas novas não têm nenhum)
-- ---------------------------------------------------------------------
create table public.papeis_usuarios (
  user_id       uuid not null references auth.users (id) on delete cascade,
  papel         public.papel not null,
  concedido_por uuid references auth.users (id) on delete set null,
  criado_em     timestamptz not null default now(),
  primary key (user_id, papel)
);
alter table public.papeis_usuarios enable row level security;

create table public.auditoria (
  id          bigint generated always as identity primary key,
  ator        uuid references auth.users (id) on delete set null,
  acao        text not null,
  entidade    text not null,
  entidade_id text,
  detalhes    jsonb,
  criado_em   timestamptz not null default now()
);
alter table public.auditoria enable row level security;
create index auditoria_entidade_idx on public.auditoria (entidade, entidade_id);
create index auditoria_criado_idx on public.auditoria (criado_em desc);

-- O usuário atual tem o papel p? (admin vale para todos)
create function public.tem_papel(p public.papel) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.papeis_usuarios
    where user_id = (select auth.uid()) and (papel = p or papel = 'admin')
  );
$$;

-- O usuário atual faz parte da equipe (qualquer papel)?
create function public.e_equipe() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid()));
$$;

create function public.registrar_auditoria(p_acao text, p_entidade text, p_id text, p_detalhes jsonb default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.auditoria (ator, acao, entidade, entidade_id, detalhes)
  values ((select auth.uid()), p_acao, p_entidade, p_id, p_detalhes);
$$;
revoke execute on function public.registrar_auditoria from anon;

-- Único caminho para conceder/retirar papéis: só admin, sempre auditado
create function public.definir_papel(p_alvo uuid, p_papel public.papel, p_conceder boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas administradores podem alterar papéis' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.papeis_usuarios (user_id, papel, concedido_por)
    values (p_alvo, p_papel, (select auth.uid())) on conflict do nothing;
  else
    if p_alvo = (select auth.uid()) and p_papel = 'admin' then
      raise exception 'Você não pode retirar o próprio papel de administrador';
    end if;
    delete from public.papeis_usuarios where user_id = p_alvo and papel = p_papel;
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'conceder_papel' else 'retirar_papel' end,
    'papeis_usuarios', p_alvo::text, jsonb_build_object('papel', p_papel));
end $$;
revoke execute on function public.definir_papel from anon;

create policy "perfil: dono ou equipe lê" on public.perfis for select to authenticated
  using (id = (select auth.uid()) or public.e_equipe());
create policy "perfil: dono edita" on public.perfis for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "papeis: dono ou admin lê" on public.papeis_usuarios for select to authenticated
  using (user_id = (select auth.uid()) or public.tem_papel('admin'));

create policy "auditoria: admin lê" on public.auditoria for select to authenticated
  using (public.tem_papel('admin'));

-- ---------------------------------------------------------------------
-- Configurações editáveis (identidade, contatos, Pix, QR, PIN kids...)
-- ---------------------------------------------------------------------
create table public.configuracoes (
  chave         text primary key,
  valor         jsonb not null,
  publico       boolean not null default true,
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid references auth.users (id) on delete set null
);
alter table public.configuracoes enable row level security;
create trigger configuracoes_atualizado before update on public.configuracoes
  for each row execute function public.tocar_atualizado_em();

create policy "config: pública lê" on public.configuracoes for select
  using (publico or public.e_equipe());
create policy "config: editor escreve" on public.configuracoes for all to authenticated
  using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

-- ---------------------------------------------------------------------
-- Páginas editáveis (sou novo, hoje/QR, contato, doutrina...)
-- ---------------------------------------------------------------------
create table public.paginas (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  titulo        text not null,
  resumo        text,
  corpo         text,               -- markdown
  blocos        jsonb not null default '[]',
  status        public.status_publicacao not null default 'rascunho',
  publicar_em   timestamptz,
  demo          boolean not null default false,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid references auth.users (id) on delete set null
);
alter table public.paginas enable row level security;
create trigger paginas_atualizado before update on public.paginas
  for each row execute function public.tocar_atualizado_em();

create policy "paginas: publicadas ou equipe" on public.paginas for select
  using ((status = 'publicado' and (publicar_em is null or publicar_em <= now())) or public.e_equipe());
create policy "paginas: editor escreve" on public.paginas for all to authenticated
  using (public.tem_papel('editor')) with check (public.tem_papel('editor'));

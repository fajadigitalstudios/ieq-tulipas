-- =====================================================================
-- Grupos completos: cor/ícone/Instagram, conteúdo de cada grupo
-- (fotos, Instagram, YouTube, materiais, devocionais), pregações por
-- grupo e uma "escola" da Faculdade para cada grupo, onde o líder põe
-- cursos.
-- =====================================================================

-- ------------------------------------------------------------ grupos
alter table public.grupos drop constraint if exists grupos_tipo_check;
alter table public.grupos add constraint grupos_tipo_check check (tipo in ('igreja', 'grupo_missionario', 'ministerio'));
alter table public.grupos add column if not exists cor text check (cor in ('vermelho', 'amarelo', 'azul', 'roxo'));
alter table public.grupos add column if not exists icone text;
alter table public.grupos add column if not exists instagram text;

-- ------------------------------------------------- conteúdo do grupo
create table public.grupo_midias (
  id        uuid primary key default gen_random_uuid(),
  grupo_id  uuid not null references public.grupos (id) on delete cascade,
  tipo      text not null check (tipo in ('foto', 'instagram', 'youtube', 'material', 'devocional')),
  titulo    text,
  url       text,           -- foto, post do Instagram, vídeo, arquivo ou link do material
  texto     text,           -- devocional (markdown) ou legenda
  ordem     int not null default 0,
  criado_por uuid default auth.uid() references auth.users (id) on delete set null,
  criado_em timestamptz not null default now()
);
alter table public.grupo_midias enable row level security;
create index grupo_midias_grupo_idx on public.grupo_midias (grupo_id, tipo, criado_em desc);

create policy "grupo_midias: público se o grupo aparece" on public.grupo_midias for select
  using (exists (select 1 from public.grupos g where g.id = grupo_id and (public.visivel(g.status, null) or public.e_equipe() or public.e_lider_do_grupo(g.id))));
create policy "grupo_midias: editor ou líder do grupo" on public.grupo_midias for all to authenticated
  using (public.tem_papel('editor') or public.e_lider_do_grupo(grupo_id))
  with check (public.tem_papel('editor') or public.e_lider_do_grupo(grupo_id));

-- ------------------------------------------------- pregações do grupo
alter table public.pregacoes add column if not exists grupo_id uuid references public.grupos (id) on delete set null;
create index if not exists pregacoes_grupo_idx on public.pregacoes (grupo_id, data desc);

-- --------------------------------------- Faculdade: escola de cada grupo
create unique index if not exists trilhas_grupo_uq on public.trilhas (grupo_id) where categoria = 'grupos' and grupo_id is not null;

create or replace function public.criar_escola_do_grupo()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.trilhas (slug, titulo, categoria, descricao, grupo_id, ordem, status, demo)
  values ('escola-' || new.slug, new.nome, 'grupos',
          'Cursos e formação de ' || new.nome || '.', new.id, 100 + new.ordem, 'rascunho', new.demo)
  on conflict do nothing;
  return new;
end $$;
revoke execute on function public.criar_escola_do_grupo() from public, anon, authenticated;
create trigger grupos_cria_escola after insert on public.grupos for each row execute function public.criar_escola_do_grupo();

/** O usuário lidera o grupo dono desta trilha? */
create or replace function public.e_lider_da_trilha(p_trilha uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.trilhas t where t.id = p_trilha and t.grupo_id is not null and public.e_lider_do_grupo(t.grupo_id));
$$;
create or replace function public.e_lider_do_curso(p_curso uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cursos c where c.id = p_curso and c.trilha_id is not null and public.e_lider_da_trilha(c.trilha_id));
$$;
revoke execute on function public.e_lider_da_trilha(uuid), public.e_lider_do_curso(uuid) from public, anon;
grant execute on function public.e_lider_da_trilha(uuid), public.e_lider_do_curso(uuid) to authenticated;

-- Líder cuida dos cursos da escola do próprio grupo (e só dela).
create policy "cursos: líder da escola do grupo" on public.cursos for all to authenticated
  using (trilha_id is not null and public.e_lider_da_trilha(trilha_id))
  with check (trilha_id is not null and public.e_lider_da_trilha(trilha_id) and destaque_home = false and demo = false);
create policy "modulos: líder da escola do grupo" on public.modulos for all to authenticated
  using (public.e_lider_do_curso(curso_id)) with check (public.e_lider_do_curso(curso_id));
create policy "aulas: líder da escola do grupo" on public.aulas for all to authenticated
  using (public.e_lider_do_curso(curso_id)) with check (public.e_lider_do_curso(curso_id));
create policy "cursos: líder vê os da sua escola" on public.cursos for select to authenticated
  using (trilha_id is not null and public.e_lider_da_trilha(trilha_id));
create policy "trilhas: líder vê a escola do grupo" on public.trilhas for select to authenticated
  using (grupo_id is not null and public.e_lider_do_grupo(grupo_id));

-- O líder lê o conteúdo completo das aulas da escola dele (para editar).
create or replace function public.conteudo_aula(p_aula uuid)
returns table (id uuid, titulo text, midia_provedor text, midia_id text, midia_url text, texto text,
               materiais jsonb, referencias text[], atividade text, duracao_seg int)
language sql stable security definer set search_path = '' as $$
  select a.id, a.titulo, a.midia_provedor, a.midia_id, a.midia_url, a.texto, a.materiais, a.referencias, a.atividade, a.duracao_seg
  from public.aulas a join public.cursos c on c.id = a.curso_id
  where a.id = p_aula
    and (public.e_equipe() or public.e_lider_do_curso(a.curso_id)
         or (public.visivel(c.status, c.publicar_em) and (a.aberta or public.matriculado(a.curso_id))));
$$;

-- Fotos e capas: o líder também envia imagens dos cursos e do conteúdo do grupo.
drop policy if exists "publico: agenda e grupos enviam" on storage.objects;
create policy "publico: agenda e grupos enviam" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (
    ((storage.foldername(name))[1] = 'eventos' and (public.tem_papel('secretaria') or public.e_lider()))
    or ((storage.foldername(name))[1] in ('grupos', 'cursos', 'grupo_midias') and public.e_lider())
  ));

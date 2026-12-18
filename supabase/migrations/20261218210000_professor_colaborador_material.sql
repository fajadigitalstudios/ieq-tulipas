-- =====================================================================
-- 1) Professor (papel "instrutor"): cuida das Trilhas (cursos, módulos, aulas, provas).
-- 2) Colaborador de grupo: envia conteúdo para a página do grupo; fica pendente até o líder
--    (ou o super admin) aprovar.
-- 3) Material de apoio da equipe, separado por público.
-- =====================================================================

-- ---------------------------------------------------------- professor
create policy "trilhas: professor" on public.trilhas for all to authenticated using (public.tem_papel('instrutor')) with check (public.tem_papel('instrutor'));
create policy "cursos: professor" on public.cursos for all to authenticated using (public.tem_papel('instrutor')) with check (public.tem_papel('instrutor'));
create policy "modulos: professor" on public.modulos for all to authenticated using (public.tem_papel('instrutor')) with check (public.tem_papel('instrutor'));
create policy "aulas: professor" on public.aulas for all to authenticated using (public.tem_papel('instrutor')) with check (public.tem_papel('instrutor'));

-- -------------------------------------------------------- colaborador
create or replace function public.e_colaborador_do_grupo(p_grupo uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grupo_membros
                 where grupo_id = p_grupo and user_id = (select auth.uid()) and funcao = 'colaborador' and status = 'ativo');
$$;
revoke execute on function public.e_colaborador_do_grupo(uuid) from public, anon;
grant execute on function public.e_colaborador_do_grupo(uuid) to authenticated;

alter table public.grupo_midias add column if not exists status text not null default 'publicado'
  check (status in ('publicado', 'pendente', 'recusado'));
alter table public.grupo_midias add column if not exists aprovado_por uuid references auth.users (id) on delete set null;
create index if not exists grupo_midias_pendentes_idx on public.grupo_midias (grupo_id) where status = 'pendente';

-- O público só vê o que foi aprovado
drop policy if exists "grupo_midias: público se o grupo aparece" on public.grupo_midias;
create policy "grupo_midias: público se o grupo aparece" on public.grupo_midias for select using (
  (status = 'publicado' and exists (select 1 from public.grupos g where g.id = grupo_midias.grupo_id and public.visivel(g.status, null)))
  or public.e_equipe() or public.e_lider_do_grupo(grupo_id) or public.e_colaborador_do_grupo(grupo_id)
);
-- Colaborador: manda para aprovação e pode desistir do que ainda não foi aprovado
create policy "grupo_midias: colaborador envia" on public.grupo_midias for insert to authenticated
  with check (public.e_colaborador_do_grupo(grupo_id) and status = 'pendente' and criado_por = (select auth.uid()));
create policy "grupo_midias: colaborador desiste" on public.grupo_midias for delete to authenticated
  using (public.e_colaborador_do_grupo(grupo_id) and status = 'pendente' and criado_por = (select auth.uid()));

-- Nomear ou tirar colaborador: super admin ou o líder do grupo
create or replace function public.definir_colaborador(p_alvo uuid, p_grupo uuid, p_conceder boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (public.tem_papel('admin') or public.e_lider_do_grupo(p_grupo)) then
    raise exception 'Apenas o super admin ou o líder do grupo podem nomear colaboradores' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.grupo_membros (grupo_id, user_id, funcao, status)
    values (p_grupo, p_alvo, 'colaborador', 'ativo')
    on conflict (grupo_id, user_id) do update set funcao = 'colaborador', status = 'ativo'
      where public.grupo_membros.funcao <> 'lider';
  else
    update public.grupo_membros set funcao = 'integrante'
    where grupo_id = p_grupo and user_id = p_alvo and funcao = 'colaborador';
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'nomear_colaborador' else 'retirar_colaborador' end,
    'grupo_membros', p_alvo::text, jsonb_build_object('grupo', p_grupo));
end $$;
revoke execute on function public.definir_colaborador(uuid, uuid, boolean) from public, anon;
grant execute on function public.definir_colaborador(uuid, uuid, boolean) to authenticated;

-- Lista de pessoas: agora também com os grupos em que colabora
drop function if exists public.buscar_pessoas(text);
create function public.buscar_pessoas(p_busca text)
returns table(id uuid, nome text, apelido text, email text, papeis public.papel[], lidera jsonb, colabora jsonb, criado_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nome, p.apelido, u.email::text,
         coalesce((select array_agg(pu.papel) from public.papeis_usuarios pu where pu.user_id = p.id), '{}'),
         coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'nome', g.nome) order by g.nome)
                   from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
                   where gm.user_id = p.id and gm.funcao = 'lider' and gm.status = 'ativo'), '[]'::jsonb),
         coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'nome', g.nome) order by g.nome)
                   from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
                   where gm.user_id = p.id and gm.funcao = 'colaborador' and gm.status = 'ativo'), '[]'::jsonb),
         p.criado_em
  from public.perfis p
  join auth.users u on u.id = p.id
  where public.tem_papel('admin')
    and (coalesce(p_busca, '') = '' or p.nome ilike '%' || p_busca || '%' or u.email ilike '%' || p_busca || '%')
  order by p.criado_em desc
  limit 50;
$$;
revoke execute on function public.buscar_pessoas(text) from public, anon;
grant execute on function public.buscar_pessoas(text) to authenticated;

-- ------------------------------------------------- material de apoio
-- publico: quem vê. 'equipe' = todos com acesso ao painel.
create table if not exists public.materiais_apoio (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  url text,
  publico text[] not null default '{equipe}',
  ordem int not null default 0,
  criado_por uuid references auth.users (id) on delete set null default auth.uid(),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.materiais_apoio enable row level security;

/** Públicos da pessoa logada, para o material de apoio. */
create or replace function public.meus_publicos()
returns text[] language sql stable security definer set search_path = '' as $$
  select array_remove(array[
    case when exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid())) then 'equipe' end,
    case when public.tem_papel('admin') then 'admin' end,
    case when public.tem_papel('secretaria') then 'secretaria' end,
    case when public.tem_papel('instrutor') then 'professor' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo') then 'lider' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'colaborador' and status = 'ativo') then 'colaborador' end
  ], null) || case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao in ('lider', 'colaborador') and status = 'ativo') then array['equipe'] else '{}'::text[] end;
$$;
revoke execute on function public.meus_publicos() from public, anon;
grant execute on function public.meus_publicos() to authenticated;

create policy "materiais_apoio: quem é do público lê" on public.materiais_apoio for select to authenticated
  using (public.tem_papel('admin') or public.tem_papel('editor') or publico && public.meus_publicos());
create policy "materiais_apoio: admin edita" on public.materiais_apoio for all to authenticated
  using (public.tem_papel('admin') or public.tem_papel('editor')) with check (public.tem_papel('admin') or public.tem_papel('editor'));
grant select, insert, update, delete on public.materiais_apoio to authenticated;

-- Colaborador envia arquivos para a pasta do próprio grupo (grupo_midias/<grupo>/...)
create policy "publico: colaborador envia ao grupo" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'grupo_midias'
              and public.e_colaborador_do_grupo(((storage.foldername(name))[2])::uuid));
-- Professor envia capas de curso
create policy "publico: professor envia capas" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'cursos' and public.tem_papel('instrutor'));

-- Integrantes do grupo com o nome, para o líder escolher colaboradores (só o líder do grupo ou o super admin).
create or replace function public.membros_do_grupo(p_grupo uuid)
returns table(user_id uuid, funcao text, nome text)
language sql stable security definer set search_path = '' as $$
  select gm.user_id, gm.funcao, coalesce(nullif(p.nome, ''), p.apelido, 'Integrante')
  from public.grupo_membros gm left join public.perfis p on p.id = gm.user_id
  where gm.grupo_id = p_grupo and gm.status = 'ativo' and gm.funcao <> 'lider'
    and (public.tem_papel('admin') or public.tem_papel('editor') or public.e_lider_do_grupo(p_grupo))
  order by 3;
$$;
revoke execute on function public.membros_do_grupo(uuid) from public, anon;
grant execute on function public.membros_do_grupo(uuid) to authenticated;

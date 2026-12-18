-- Downloads para membros e visitantes no mesmo cadastro do material de apoio.
--   membros = qualquer pessoa com conta;  todos = qualquer visitante do site
create or replace function public.meus_publicos()
returns text[] language sql stable security definer set search_path = '' as $$
  select array['todos']
    || case when (select auth.uid()) is not null then array['membros'] else '{}'::text[] end
    || array_remove(array[
    case when exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid())) then 'equipe' end,
    case when public.tem_papel('admin') then 'admin' end,
    case when public.tem_papel('secretaria') then 'secretaria' end,
    case when public.tem_papel('instrutor') then 'professor' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo') then 'lider' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'colaborador' and status = 'ativo') then 'colaborador' end
  ], null) || case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao in ('lider', 'colaborador') and status = 'ativo') then array['equipe'] else '{}'::text[] end;
$$;
grant execute on function public.meus_publicos() to anon, authenticated;

drop policy if exists "materiais_apoio: quem é do público lê" on public.materiais_apoio;
create policy "materiais_apoio: quem é do público lê" on public.materiais_apoio for select
  using (publico && public.meus_publicos() or public.tem_papel('admin') or public.tem_papel('editor'));
grant select on public.materiais_apoio to anon;

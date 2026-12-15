-- Níveis de acesso: super admin, secretaria (agenda), líder de grupo (só o seu grupo) e membro.
-- Uma pessoa pode acumular: ex. pastor que é super admin e também líder de um grupo.
-- (O valor 'secretaria' do tipo papel foi criado na migração anterior, 20261215115900.)

-- É líder de algum grupo?
create or replace function public.e_lider() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grupo_membros
    where user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo');
$$;

-- Agenda: secretaria cuida de todos os eventos; líder só dos eventos do próprio grupo.
create policy "eventos: secretaria" on public.eventos for all to authenticated
  using (public.tem_papel('secretaria')) with check (public.tem_papel('secretaria'));
create policy "eventos: líder do grupo" on public.eventos for all to authenticated
  using (grupo_id is not null and public.e_lider_do_grupo(grupo_id))
  with check (grupo_id is not null and public.e_lider_do_grupo(grupo_id));

-- Líder vê o próprio grupo mesmo em rascunho.
create policy "grupos: líder lê o seu" on public.grupos for select to authenticated
  using (public.e_lider_do_grupo(id));

-- Líder cuida dos integrantes, mas não nomeia nem tira líderes (isso é do super admin).
drop policy if exists "membros: líder ou editor gerencia" on public.grupo_membros;
create policy "membros: líder ou editor gerencia" on public.grupo_membros for all to authenticated
  using (public.tem_papel('editor') or (public.e_lider_do_grupo(grupo_id) and funcao <> 'lider'))
  with check (public.tem_papel('editor') or (public.e_lider_do_grupo(grupo_id) and funcao <> 'lider'));

-- Líder vê quem se inscreveu nos eventos do grupo dele.
create policy "inscricoes: líder vê eventos do grupo" on public.inscricoes for select to authenticated
  using (exists (select 1 from public.eventos e where e.id = evento_id and e.grupo_id is not null and public.e_lider_do_grupo(e.grupo_id)));

-- Fotos: secretaria e líderes enviam imagens de eventos; líderes, do próprio grupo.
create policy "publico: agenda e grupos enviam" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (
    ((storage.foldername(name))[1] = 'eventos' and (public.tem_papel('secretaria') or public.e_lider()))
    or ((storage.foldername(name))[1] = 'grupos' and public.e_lider())
  ));

-- Dar ou tirar papéis: só super admin; a igreja nunca fica sem super admin.
create or replace function public.definir_papel(p_alvo uuid, p_papel public.papel, p_conceder boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas super admins podem alterar acessos' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.papeis_usuarios (user_id, papel, concedido_por)
    values (p_alvo, p_papel, (select auth.uid())) on conflict do nothing;
  else
    if p_papel = 'admin' then
      if p_alvo = (select auth.uid()) then
        raise exception 'Você não pode tirar o seu próprio acesso de super admin. Peça a outro super admin.';
      end if;
      if (select count(*) from public.papeis_usuarios where papel = 'admin') <= 1 then
        raise exception 'Precisa sobrar pelo menos um super admin.';
      end if;
    end if;
    delete from public.papeis_usuarios where user_id = p_alvo and papel = p_papel;
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'conceder_papel' else 'retirar_papel' end,
    'papeis_usuarios', p_alvo::text, jsonb_build_object('papel', p_papel));
end $$;

-- Nomear ou tirar líder de um grupo: só super admin.
create or replace function public.definir_lider(p_alvo uuid, p_grupo uuid, p_conceder boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas super admins podem nomear líderes' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.grupo_membros (grupo_id, user_id, funcao, status)
    values (p_grupo, p_alvo, 'lider', 'ativo')
    on conflict (grupo_id, user_id) do update set funcao = 'lider', status = 'ativo';
  else
    update public.grupo_membros set funcao = 'integrante'
    where grupo_id = p_grupo and user_id = p_alvo and funcao = 'lider';
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'nomear_lider' else 'retirar_lider' end,
    'grupo_membros', p_alvo::text, jsonb_build_object('grupo', p_grupo));
end $$;
revoke execute on function public.definir_lider(uuid, uuid, boolean) from public, anon;
grant execute on function public.definir_lider(uuid, uuid, boolean) to authenticated;

-- Lista de pessoas para o super admin, com os grupos que cada uma lidera.
drop function if exists public.buscar_pessoas(text);
create function public.buscar_pessoas(p_busca text)
returns table(id uuid, nome text, apelido text, email text, papeis public.papel[], lidera jsonb, criado_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nome, p.apelido, u.email::text,
         coalesce((select array_agg(pu.papel) from public.papeis_usuarios pu where pu.user_id = p.id), '{}'),
         coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'nome', g.nome) order by g.nome)
                   from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
                   where gm.user_id = p.id and gm.funcao = 'lider' and gm.status = 'ativo'), '[]'::jsonb),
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

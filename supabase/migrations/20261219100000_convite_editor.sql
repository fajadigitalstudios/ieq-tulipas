-- Convite para ser Editor do site: o super admin cria o link, a pessoa aceita com a própria conta.
create table public.convites_equipe (
  id uuid primary key default gen_random_uuid(),
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  papel public.papel not null default 'editor' check (papel = 'editor'),
  criado_por uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  vence_em timestamptz not null default now() + interval '7 days',
  aceito_por uuid references auth.users (id) on delete set null,
  aceito_em timestamptz,
  cancelado_em timestamptz
);
create index on public.convites_equipe (criado_por);
create index on public.convites_equipe (aceito_por);
alter table public.convites_equipe enable row level security;
revoke all on public.convites_equipe from anon, authenticated;
grant select on public.convites_equipe to authenticated;
-- Só leitura, e só para super admin. Criar, aceitar e cancelar passam pelas funções abaixo.
create policy "convites: super admin lê" on public.convites_equipe for select to authenticated
  using (public.tem_papel('admin'));

create function public.criar_convite(p_nome text)
returns text language plpgsql security definer set search_path = '' as $$
declare c public.convites_equipe;
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins podem convidar' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_nome, ''))) not between 2 and 80 then raise exception 'Escreva o nome da pessoa'; end if;
  insert into public.convites_equipe (nome, criado_por) values (btrim(p_nome), (select auth.uid())) returning * into c;
  perform public.registrar_auditoria('criar_convite', 'convites_equipe', c.id::text, jsonb_build_object('papel', c.papel, 'nome', c.nome));
  return c.token;
end $$;

create function public.cancelar_convite(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins podem cancelar convites' using errcode = '42501'; end if;
  update public.convites_equipe set cancelado_em = now() where id = p_id and aceito_em is null and cancelado_em is null;
  if found then perform public.registrar_auditoria('cancelar_convite', 'convites_equipe', p_id::text, null); end if;
end $$;

-- O que a página do convite pode saber: só se ele vale e o nome escrito nele.
create function public.ver_convite(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when c.aceito_por is not null and c.aceito_por = (select auth.uid()) then jsonb_build_object('situacao', 'seu')
      when c.aceito_em is not null then jsonb_build_object('situacao', 'usado')
      when c.cancelado_em is not null then jsonb_build_object('situacao', 'cancelado')
      when c.vence_em < now() then jsonb_build_object('situacao', 'vencido')
      else jsonb_build_object('situacao', 'valido', 'nome', c.nome, 'vence_em', c.vence_em) end
    from public.convites_equipe c where c.token = p_token), jsonb_build_object('situacao', 'inexistente'));
$$;

create function public.aceitar_convite(p_token text)
returns text language plpgsql security definer set search_path = '' as $$
declare c public.convites_equipe; eu uuid := (select auth.uid());
begin
  if eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  select * into c from public.convites_equipe where token = p_token for update;
  if not found then return 'inexistente'; end if;
  if c.aceito_por = eu then return 'ok'; end if;
  if c.aceito_em is not null then return 'usado'; end if;
  if c.cancelado_em is not null then return 'cancelado'; end if;
  if c.vence_em < now() then return 'vencido'; end if;
  -- Quem convidou precisa continuar sendo super admin
  if not exists (select 1 from public.papeis_usuarios p where p.user_id = c.criado_por and p.papel = 'admin') then return 'cancelado'; end if;
  -- Quem já edita o site não gasta o convite de outra pessoa
  if exists (select 1 from public.papeis_usuarios p where p.user_id = eu and p.papel in ('admin', 'editor')) then return 'ja_tem'; end if;
  insert into public.papeis_usuarios (user_id, papel, concedido_por) values (eu, c.papel, c.criado_por);
  update public.convites_equipe set aceito_por = eu, aceito_em = now() where id = c.id;
  -- No histórico aparece quem convidou
  insert into public.auditoria (ator, acao, entidade, entidade_id, detalhes)
  values (c.criado_por, 'conceder_papel', 'papeis_usuarios', eu::text, jsonb_build_object('papel', c.papel, 'convite', c.id));
  return 'ok';
end $$;

revoke execute on function public.criar_convite(text), public.cancelar_convite(uuid), public.ver_convite(text), public.aceitar_convite(text) from public, anon;
grant execute on function public.criar_convite(text), public.cancelar_convite(uuid), public.ver_convite(text), public.aceitar_convite(text) to authenticated;
grant execute on function public.ver_convite(text) to anon;

-- O Pix já era só do super admin na tela. Agora o banco também garante isso.
create policy "config: pix só super admin cria" on public.configuracoes as restrictive for insert to authenticated
  with check (chave <> 'pix' or public.tem_papel('admin'));
create policy "config: pix só super admin muda" on public.configuracoes as restrictive for update to authenticated
  using (chave <> 'pix' or public.tem_papel('admin')) with check (chave <> 'pix' or public.tem_papel('admin'));
create policy "config: pix só super admin apaga" on public.configuracoes as restrictive for delete to authenticated
  using (chave <> 'pix' or public.tem_papel('admin'));

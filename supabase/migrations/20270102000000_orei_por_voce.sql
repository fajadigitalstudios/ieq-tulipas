-- Quem pediu oração fica sabendo que alguém orou. O aviso não diz quem orou nem mostra o pedido.

/** No máximo um aviso por dia para cada pessoa, para não encher o celular. */
create function public.avisar_que_oraram(p_oracao uuid, p_titulo text) returns void
language sql security definer set search_path to '' as $$
  insert into public.avisos (user_id, titulo, texto, link)
  select o.autor_id, p_titulo, 'Você não está só. Toque para ver o seu pedido.', '/perfil#pedidos'
  from public.oracoes o
  where o.id = p_oracao and o.autor_id is not null and o.autor_id is distinct from (select auth.uid())
    and not exists (select 1 from public.avisos a where a.user_id = o.autor_id and a.titulo = p_titulo and a.criado_em > now() - interval '1 day')
$$;
revoke execute on function public.avisar_que_oraram(uuid, text) from public, anon, authenticated;

create or replace function public.alternar_oracao(p_oracao uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_estado text;
begin
  if v_user is null then raise exception 'Entre na sua conta'; end if;
  if not exists (select 1 from public.oracoes where id = p_oracao and status = 'aprovado' and visibilidade = 'publicacao') then
    raise exception 'Pedido indisponível';
  end if;
  select estado into v_estado from public.oracao_oramos where oracao_id = p_oracao and user_id = v_user;
  if v_estado is null then
    insert into public.oracao_oramos (oracao_id, user_id, estado) values (p_oracao, v_user, 'orando');
    return 'orando';
  end if;
  update public.oracao_oramos set estado = case when estado = 'orando' then 'orei' else 'orando' end, atualizado_em = now()
    where oracao_id = p_oracao and user_id = v_user returning estado into v_estado;
  if v_estado = 'orei' then perform public.avisar_que_oraram(p_oracao, 'Alguém orou por você'); end if;
  return v_estado;
end $$;

create or replace function public.moderar(p_entidade text, p_id uuid, p_acao public.status_moderacao, p_nota text default null)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.tem_papel('moderador') then
    raise exception 'Sem permissão de moderação' using errcode = '42501';
  end if;
  if p_entidade = 'oracoes' then
    update public.oracoes set status = p_acao, nota_moderacao = p_nota where id = p_id;
    -- Pedido só para a equipe não vai para o mural: "aprovar" quer dizer "já oramos"
    if p_acao = 'aprovado' and exists (select 1 from public.oracoes where id = p_id and visibilidade = 'equipe') then
      perform public.avisar_que_oraram(p_id, 'A equipe de oração orou por você');
    end if;
  elsif p_entidade = 'testemunhos' then
    update public.testemunhos set status = p_acao, nota_moderacao = p_nota where id = p_id;
  else
    raise exception 'Entidade inválida';
  end if;
  insert into public.moderacao_log (entidade, entidade_id, acao, nota, ator)
  values (p_entidade, p_id, p_acao, p_nota, (select auth.uid()));
end $$;

/** Os pedidos da própria pessoa. A coluna do autor fica fechada para ninguém descobrir quem fez um pedido sem nome. */
create function public.meus_pedidos_de_oracao() returns table (id uuid, texto text, status public.status_moderacao, visibilidade text, nota_moderacao text, oramos int, criado_em timestamptz)
language sql stable security definer set search_path to '' as $$
  select o.id, o.texto, o.status, o.visibilidade, o.nota_moderacao, o.oramos, o.criado_em from public.oracoes o
  where o.autor_id = (select auth.uid()) order by o.criado_em desc limit 5
$$;
revoke execute on function public.meus_pedidos_de_oracao() from public, anon;
grant execute on function public.meus_pedidos_de_oracao() to authenticated;

-- Agenda: a estrela que leva um evento para o destaque da página inicial e o endereço de quem é em outro lugar.
-- Escala: convite que coloca a pessoa no grupo, e o nome dela aparece para quem monta.

alter table public.eventos
  add column destaque boolean not null default false,
  add column endereco text check (length(endereco) <= 300);

create or replace function public.eventos_pedir_aprovacao() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if (select auth.uid()) is null then return new; end if;
  -- A estrela é de quem cuida da agenda da igreja, não do líder de um grupo.
  if not public.tem_papel('editor') and not public.tem_papel('secretaria') then
    new.destaque := tg_op = 'UPDATE' and old.destaque;
  end if;
  if public.e_so_secretaria() then
    -- Dar ou tirar a estrela não muda o evento, então não volta para aprovação.
    if tg_op = 'UPDATE' and to_jsonb(new) - array['destaque', 'atualizado_em'] = to_jsonb(old) - array['destaque', 'atualizado_em'] then
      return new;
    end if;
    new.status := 'rascunho';
    new.aguardando_aprovacao := true;
    new.pedido_por := (select auth.uid());
    new.aprovado_por := null;
  end if;
  return new;
end $$;

/* Uma estrela só: ao destacar um evento, o anterior sai. */
create function public.destacar_evento(p_evento uuid, p_destacar boolean) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.tem_papel('editor') and not public.tem_papel('secretaria') then
    raise exception 'Só quem cuida da agenda escolhe o destaque' using errcode = '42501';
  end if;
  if p_destacar and not exists (select 1 from public.eventos where id = p_evento and status = 'publicado' and visibilidade = 'publico') then
    raise exception 'Só dá para destacar o que já está no site para todos';
  end if;
  update public.eventos set destaque = p_destacar and id = p_evento
  where id = p_evento or (p_destacar and destaque);
end $$;

update public.eventos set destaque = true where slug = 'culto-da-virada-2026-12-31-ee04';

-- Um link por grupo, para mandar no WhatsApp do grupo. Quem abre e aceita entra como integrante, nunca como líder.
create table public.grupo_convites (
  grupo_id uuid primary key references public.grupos(id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  vence_em timestamptz not null default now() + interval '30 days'
);
alter table public.grupo_convites enable row level security;
revoke all on public.grupo_convites from anon, authenticated;

/* O link que vale hoje (nulo se não há). p_novo: cria outro, e o antigo para de funcionar. */
create function public.convite_do_grupo(p_grupo uuid, p_novo boolean) returns text
language plpgsql security definer set search_path to '' as $$
declare v_token text;
begin
  if not public.pode_escalar(p_grupo) then
    raise exception 'Só o líder e o vice-líder convidam para este grupo' using errcode = '42501';
  end if;
  if p_novo then
    delete from public.grupo_convites where grupo_id = p_grupo;
    insert into public.grupo_convites (grupo_id) values (p_grupo) returning token into v_token;
    perform public.registrar_auditoria('convidar_para_grupo', 'grupos', p_grupo::text, null);
  else
    select token into v_token from public.grupo_convites where grupo_id = p_grupo and vence_em > now();
  end if;
  return v_token;
end $$;

/* O que a página do convite pode saber: o nome do grupo e se quem abriu já está nele. */
create function public.ver_convite_grupo(p_token text) returns table (grupo text, ja_esta boolean)
language sql stable security definer set search_path to '' as $$
  select g.nome, public.e_membro_do_grupo(g.id)
  from public.grupo_convites c join public.grupos g on g.id = c.grupo_id
  where c.token = p_token and c.vence_em > now();
$$;

create function public.aceitar_convite_grupo(p_token text) returns boolean
language plpgsql security definer set search_path to '' as $$
declare v_grupo uuid; v_eu uuid := (select auth.uid()); v_historia text;
begin
  if v_eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  select grupo_id into v_grupo from public.grupo_convites where token = p_token and vence_em > now();
  if v_grupo is null then return false; end if;
  -- Quem já tinha saído volta como integrante, com a história que escreveu.
  delete from public.grupo_membros where grupo_id = v_grupo and user_id = v_eu and status <> 'ativo' returning historia into v_historia;
  insert into public.grupo_membros (grupo_id, user_id, funcao, status, historia)
  values (v_grupo, v_eu, 'integrante', 'ativo', v_historia) on conflict (grupo_id, user_id) do nothing;
  if found then perform public.registrar_auditoria('entrar_no_grupo', 'grupo_membros', v_eu::text, jsonb_build_object('grupo', v_grupo)); end if;
  return true;
end $$;

/* Tira um integrante e cancela o link, senão a pessoa entraria de novo por ele. */
create function public.tirar_do_grupo(p_grupo uuid, p_pessoa uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.pode_escalar(p_grupo) then
    raise exception 'Só o líder e o vice-líder cuidam das pessoas deste grupo' using errcode = '42501';
  end if;
  update public.grupo_membros set status = 'saiu' where grupo_id = p_grupo and user_id = p_pessoa and funcao = 'integrante' and status = 'ativo';
  if not found then raise exception 'Só dá para tirar integrantes'; end if;
  delete from public.grupo_convites where grupo_id = p_grupo;
  perform public.registrar_auditoria('tirar_do_grupo', 'grupo_membros', p_pessoa::text, jsonb_build_object('grupo', p_grupo));
end $$;

-- O vice-líder também vê quem é do grupo, porque monta a escala.
create or replace function public.membros_do_grupo(p_grupo uuid)
returns table(user_id uuid, funcao text, nome text)
language sql stable security definer set search_path = '' as $$
  select gm.user_id, gm.funcao, coalesce(nullif(p.nome, ''), p.apelido, 'Integrante')
  from public.grupo_membros gm left join public.perfis p on p.id = gm.user_id
  where gm.grupo_id = p_grupo and gm.status = 'ativo' and gm.funcao <> 'lider' and public.pode_escalar(p_grupo)
  order by 3;
$$;

revoke execute on function public.destacar_evento(uuid, boolean), public.convite_do_grupo(uuid, boolean), public.ver_convite_grupo(text),
  public.aceitar_convite_grupo(text), public.tirar_do_grupo(uuid, uuid) from public, anon;
grant execute on function public.destacar_evento(uuid, boolean), public.convite_do_grupo(uuid, boolean), public.ver_convite_grupo(text),
  public.aceitar_convite_grupo(text), public.tirar_do_grupo(uuid, uuid) to authenticated;
grant execute on function public.ver_convite_grupo(text) to anon;

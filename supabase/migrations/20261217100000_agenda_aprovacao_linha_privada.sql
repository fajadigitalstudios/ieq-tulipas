-- =====================================================================
-- 1) Agenda: o que a secretaria marca fica esperando o super admin aprovar.
-- 2) Linha privada com a igreja: conversas confidenciais (mensagens,
--    solicitações, pedidos de ajuda e missões).
-- =====================================================================

-- ------------------------------------------------------------ agenda
alter table public.eventos add column if not exists aguardando_aprovacao boolean not null default false;
alter table public.eventos add column if not exists pedido_por uuid references auth.users (id) on delete set null;
alter table public.eventos add column if not exists aprovado_por uuid references auth.users (id) on delete set null;
create index if not exists eventos_aguardando_idx on public.eventos (aguardando_aprovacao) where aguardando_aprovacao;

/** Tem acesso de secretaria, mas não de editor nem super admin. */
create or replace function public.e_so_secretaria()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid()) and papel = 'secretaria')
     and not public.tem_papel('editor');
$$;
grant execute on function public.e_so_secretaria() to authenticated;

create or replace function public.eventos_pedir_aprovacao()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and public.e_so_secretaria() then
    new.status := 'rascunho';
    new.aguardando_aprovacao := true;
    new.pedido_por := (select auth.uid());
    new.aprovado_por := null;
  end if;
  return new;
end $$;
revoke execute on function public.eventos_pedir_aprovacao() from public, anon, authenticated;
drop trigger if exists eventos_pedir_aprovacao on public.eventos;
create trigger eventos_pedir_aprovacao before insert or update on public.eventos
  for each row execute function public.eventos_pedir_aprovacao();

/** Super admin aprova (publica) ou recusa (arquiva) um evento pedido pela secretaria. */
create or replace function public.aprovar_evento(p_evento uuid, p_aprovar boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas super admins aprovam a agenda' using errcode = '42501';
  end if;
  update public.eventos
     set status = case when p_aprovar then 'publicado'::public.status_publicacao else 'arquivado'::public.status_publicacao end,
         aguardando_aprovacao = false,
         aprovado_por = (select auth.uid())
   where id = p_evento;
  perform public.registrar_auditoria(case when p_aprovar then 'aprovar_evento' else 'recusar_evento' end, 'eventos', p_evento::text, null);
end $$;
revoke execute on function public.aprovar_evento(uuid, boolean) from public, anon;
grant execute on function public.aprovar_evento(uuid, boolean) to authenticated;

-- ------------------------------------------------- linha privada
create table public.conversas (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo             text not null check (tipo in ('mensagem', 'solicitacao', 'ajuda', 'missoes')),
  assunto          text not null check (char_length(assunto) between 1 and 150),
  status           text not null default 'aberta' check (status in ('aberta', 'respondida', 'encerrada')),
  nova_para_igreja boolean not null default true,
  nova_para_pessoa boolean not null default false,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);
alter table public.conversas enable row level security;
create index conversas_user_idx on public.conversas (user_id, atualizado_em desc);
create index conversas_fila_idx on public.conversas (status, atualizado_em desc);

create table public.conversa_mensagens (
  id          uuid primary key default gen_random_uuid(),
  conversa_id uuid not null references public.conversas (id) on delete cascade,
  autor       uuid default auth.uid() references auth.users (id) on delete set null,
  da_igreja   boolean not null default false,
  texto       text not null check (char_length(texto) between 1 and 4000),
  criado_em   timestamptz not null default now()
);
alter table public.conversa_mensagens enable row level security;
create index conversa_mensagens_idx on public.conversa_mensagens (conversa_id, criado_em);

/**
 * Quem da igreja atende cada tipo: pedidos de ajuda e missões só o super admin (pastores);
 * mensagens e solicitações também a secretaria.
 */
create or replace function public.pode_atender(p_tipo text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.tem_papel('admin') or (p_tipo in ('mensagem', 'solicitacao') and public.tem_papel('secretaria'));
$$;
grant execute on function public.pode_atender(text) to authenticated;

create policy "conversas: a pessoa ou quem atende" on public.conversas for select to authenticated
  using (user_id = (select auth.uid()) or public.pode_atender(tipo));
create policy "conversas: a pessoa abre" on public.conversas for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'aberta');
create policy "conversas: quem atende muda o estado" on public.conversas for update to authenticated
  using (public.pode_atender(tipo)) with check (public.pode_atender(tipo));

create policy "mensagens: a pessoa ou quem atende" on public.conversa_mensagens for select to authenticated
  using (exists (select 1 from public.conversas c where c.id = conversa_id and (c.user_id = (select auth.uid()) or public.pode_atender(c.tipo))));
create policy "mensagens: a pessoa ou quem atende escreve" on public.conversa_mensagens for insert to authenticated
  with check (
    autor = (select auth.uid()) and exists (
      select 1 from public.conversas c where c.id = conversa_id and (
        (not da_igreja and c.user_id = (select auth.uid()) and c.status <> 'encerrada')
        or (da_igreja and public.pode_atender(c.tipo))
      )
    )
  );

-- Limite contra abuso: até 10 conversas novas por pessoa em 24 horas.
create or replace function public.conversas_limite()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.conversas where user_id = new.user_id and criado_em > now() - interval '24 hours') >= 10 then
    raise exception 'Muitas conversas abertas hoje. Tente amanhã ou fale pelo WhatsApp.' using errcode = '54000';
  end if;
  return new;
end $$;
revoke execute on function public.conversas_limite() from public, anon, authenticated;
create trigger conversas_limite before insert on public.conversas for each row execute function public.conversas_limite();

-- Cada mensagem nova atualiza a conversa (quem precisa ler e o estado).
create or replace function public.conversa_mensagem_nova()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversas set
    atualizado_em = now(),
    status = case when status = 'encerrada' then status when new.da_igreja then 'respondida' else 'aberta' end,
    nova_para_igreja = not new.da_igreja,
    nova_para_pessoa = new.da_igreja
  where id = new.conversa_id;
  return new;
end $$;
revoke execute on function public.conversa_mensagem_nova() from public, anon, authenticated;
create trigger conversa_mensagem_nova after insert on public.conversa_mensagens for each row execute function public.conversa_mensagem_nova();

/** Marca a conversa como lida por quem abriu (a pessoa ou a igreja). */
create or replace function public.marcar_conversa_lida(p_conversa uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare c public.conversas;
begin
  select * into c from public.conversas where id = p_conversa;
  if c.id is null then return; end if;
  if c.user_id = (select auth.uid()) then
    update public.conversas set nova_para_pessoa = false where id = p_conversa;
  elsif public.pode_atender(c.tipo) then
    update public.conversas set nova_para_igreja = false where id = p_conversa;
  end if;
end $$;
revoke execute on function public.marcar_conversa_lida(uuid) from public, anon;
grant execute on function public.marcar_conversa_lida(uuid) to authenticated;

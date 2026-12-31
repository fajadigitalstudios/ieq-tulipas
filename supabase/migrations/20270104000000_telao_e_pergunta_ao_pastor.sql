-- Telão do culto (Mídia, Recepção e Sonoplastia) e perguntas para o pastor (Mídia e pastores). O super admin entra em tudo.

/** Super admin, ou integrante confirmado de um destes grupos. */
create function public.sou_da_area(p_slugs text[]) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.tem_papel('admin') or exists (
    select 1 from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
    where gm.user_id = (select auth.uid()) and gm.status = 'ativo' and g.slug = any (p_slugs));
$$;
revoke execute on function public.sou_da_area(text[]) from public, anon;
grant execute on function public.sou_da_area(text[]) to authenticated;

-- O nome que vem do cartão nasce escondido: a equipe confere antes de ir para o telão.
create table public.telao_itens (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('aviso', 'visitante', 'flyer')),
  texto text not null check (char_length(texto) between 2 and 200),
  imagem text check (imagem ~ '^https://[a-z0-9]+[.]supabase[.]co/storage/v1/object/public/publico/telao/[A-Za-z0-9._-]+$'),
  mostrar boolean not null default true,
  criado_em timestamptz not null default now(),
  check ((tipo = 'flyer') = (imagem is not null))
);
alter table public.telao_itens enable row level security;
revoke all on public.telao_itens from anon, authenticated;
grant select, delete, insert (tipo, texto, imagem), update (mostrar, texto) on public.telao_itens to authenticated;
create policy "telao: só as áreas do culto" on public.telao_itens for all to authenticated
  using ((select public.sou_da_area(array['midia', 'recepcao', 'sonoplastia'])))
  with check ((select public.sou_da_area(array['midia', 'recepcao', 'sonoplastia'])));
create policy "publico: áreas do culto cuidam dos flyers do telão" on storage.objects for all to authenticated
  using (bucket_id = 'publico' and (storage.foldername(name))[1] = 'telao' and (select public.sou_da_area(array['midia', 'recepcao', 'sonoplastia'])))
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'telao' and (select public.sou_da_area(array['midia', 'recepcao', 'sonoplastia'])));
-- Nome de visitante só vale no dia (roda às 3h40 de Brasília)
select cron.schedule('telao-visitantes', '40 6 * * *', $$delete from public.telao_itens where tipo = 'visitante' and criado_em < date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'$$);

-- O cartão ganha a autorização para o telão. Quem ainda está com a página antiga aberta envia sem ela, e o nome não vai.
drop function public.deixar_cartao(text, text, text);
create function public.deixar_cartao(p_nome text, p_telefone text, p_quer text, p_telao boolean default false) returns void
language plpgsql security definer set search_path to '' as $$
declare v_tel text := regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g');
begin
  -- shortcut: limite único para a igreja toda, trocar por limite por aparelho se alguém abusar
  if (select count(*) from public.visitantes where criado_em > now() - interval '1 day') >= 200 then
    raise exception 'Recebemos muitos cartões hoje. Fale com a equipe de boas-vindas.';
  end if;
  -- Tocar duas vezes em enviar não cria dois cartões
  if exists (select 1 from public.visitantes where telefone = v_tel and criado_em > now() - interval '1 day') then return; end if;
  insert into public.visitantes (nome, telefone, quer) values (btrim(p_nome), v_tel, p_quer);
  if p_telao then insert into public.telao_itens (tipo, texto, mostrar) values ('visitante', btrim(p_nome), false); end if;
  -- Um aviso por culto, não um por pessoa
  insert into public.avisos (user_id, titulo, texto, link)
  select distinct pu.user_id, 'Tem visitante novo', 'Toque para ver quem deixou o contato.', '/painel/visitantes'
  from public.papeis_usuarios pu
  where pu.papel in ('admin', 'secretaria')
    and not exists (select 1 from public.avisos a where a.user_id = pu.user_id and a.link = '/painel/visitantes' and a.criado_em > now() - interval '2 hours');
end $$;
revoke execute on function public.deixar_cartao(text, text, text, boolean) from public;
grant execute on function public.deixar_cartao(text, text, text, boolean) to anon, authenticated;

create table public.perguntas_pastor (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  texto text not null check (char_length(texto) between 5 and 400),
  resposta text check (char_length(resposta) between 2 and 2000),
  criado_em timestamptz not null default now()
);
create index perguntas_pastor_user on public.perguntas_pastor (user_id);
alter table public.perguntas_pastor enable row level security;
revoke all on public.perguntas_pastor from anon, authenticated;
grant select, delete on public.perguntas_pastor to authenticated;
create policy "perguntas: cada um lê as suas" on public.perguntas_pastor for select to authenticated using (user_id = (select auth.uid()));
create policy "perguntas: cada um apaga as suas" on public.perguntas_pastor for delete to authenticated using (user_id = (select auth.uid()));
select cron.schedule('perguntas-antigas', '45 6 * * *', $$delete from public.perguntas_pastor where criado_em < now() - interval '6 months'$$);

create function public.perguntar_ao_pastor(p_texto text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := auth.uid();
begin
  if v_eu is null then raise exception 'Entre na sua conta para perguntar.'; end if;
  if exists (select 1 from public.perguntas_pastor where user_id = v_eu and texto = btrim(p_texto) and criado_em > now() - interval '1 day') then return; end if;
  if (select count(*) from public.perguntas_pastor where user_id = v_eu and criado_em > now() - interval '1 day') >= 5 then raise exception 'limite_do_dia'; end if;
  insert into public.perguntas_pastor (user_id, texto) values (v_eu, btrim(p_texto));
  -- Um aviso por culto, não um por pergunta
  insert into public.avisos (user_id, titulo, texto, link)
  select q.user_id, 'Pergunta para o pastor', 'Toque para ver as perguntas.', '/painel/perguntas'
  from (select pu.user_id from public.papeis_usuarios pu where pu.papel = 'admin'
        union select gm.user_id from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id where g.slug = 'midia' and gm.status = 'ativo') q
  where q.user_id <> v_eu and not exists (select 1 from public.avisos a where a.user_id = q.user_id and a.link = '/painel/perguntas' and a.criado_em > now() - interval '2 hours');
end $$;

/** As perguntas, sem dizer de quem são. A resposta escrita só volta para os pastores. */
create function public.perguntas_para_o_pastor() returns table (id uuid, texto text, criado_em timestamptz, respondida boolean, resposta text)
language sql stable security definer set search_path to '' as $$
  select p.id, p.texto, p.criado_em, p.resposta is not null, case when (select public.tem_papel('admin')) then p.resposta end
  from public.perguntas_pastor p where (select public.sou_da_area(array['midia'])) order by p.resposta is not null, p.criado_em desc limit 300
$$;

create function public.responder_pergunta(p_id uuid, p_resposta text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_quem uuid;
begin
  if not public.tem_papel('admin') then raise exception 'Só os pastores respondem.'; end if;
  update public.perguntas_pastor set resposta = btrim(p_resposta) where id = p_id returning user_id into v_quem;
  if v_quem is null then raise exception 'Esta pergunta não existe mais.'; end if;
  insert into public.avisos (user_id, titulo, texto, link) values (v_quem, 'O pastor respondeu a sua pergunta', 'Toque para ler.', '/pergunta-ao-pastor');
end $$;

create function public.tirar_pergunta(p_id uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.sou_da_area(array['midia']) then raise exception 'Só a Mídia e os pastores.'; end if;
  -- A Mídia limpa a lista; o que o pastor já respondeu só ele apaga
  delete from public.perguntas_pastor where id = p_id and (resposta is null or public.tem_papel('admin'));
end $$;
revoke execute on function public.perguntar_ao_pastor(text), public.perguntas_para_o_pastor(), public.responder_pergunta(uuid, text), public.tirar_pergunta(uuid) from public, anon;
grant execute on function public.perguntar_ao_pastor(text), public.perguntas_para_o_pastor(), public.responder_pergunta(uuid, text), public.tirar_pergunta(uuid) to authenticated;

-- Material de apoio por área: cada ministério do culto vê só o seu.
create or replace function public.meus_publicos() returns text[]
language sql stable security definer set search_path to '' as $$
  select array['todos']
    || case when (select auth.uid()) is not null then array['membros'] else '{}'::text[] end
    || array_remove(array[
    case when exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid())) then 'equipe' end,
    case when public.tem_papel('admin') then 'admin' end,
    case when public.tem_papel('secretaria') then 'secretaria' end,
    case when public.tem_papel('instrutor') then 'professor' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo') then 'lider' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'colaborador' and status = 'ativo') then 'colaborador' end
  ], null) || case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao in ('lider', 'colaborador') and status = 'ativo') then array['equipe'] else '{}'::text[] end
    || array(select g.slug from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
             where gm.user_id = (select auth.uid()) and gm.status = 'ativo' and g.slug in ('midia', 'recepcao', 'sonoplastia'));
$$;

update public.paginas set corpo = replace(replace(corpo,
  'Só os pastores e a secretaria leem. Apagamos sozinhos depois de 6 meses, ou antes se você pedir.',
  'Só os pastores e a secretaria leem. Apagamos sozinhos depois de 6 meses, ou antes se você pedir. Se você autorizar, o seu nome, sem o WhatsApp, aparece no telão do culto e some dessa lista no dia seguinte.'),
  'e o pedido é apagado depois de 3 meses.',
  'e o pedido é apagado depois de 3 meses. Se você fizer uma pergunta para o pastor, os pastores e a equipe de Mídia veem a pergunta sem o seu nome, ela pode aparecer no telão, e é apagada depois de 6 meses.')
where slug = 'privacidade';

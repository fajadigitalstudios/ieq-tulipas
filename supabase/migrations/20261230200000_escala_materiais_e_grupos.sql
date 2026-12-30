-- Escala: só a liderança do grupo monta; músicas, links e arquivos; a pessoa pede para entrar no grupo;
-- e o alerta no celular chega para quem ligou os avisos, mesmo sem ter aberto a tela de Lembretes.

-- Quem edita o site não mexe mais na escala dos outros. O super admin continua podendo, para socorrer um grupo sem líder.
create or replace function public.pode_escalar(p_grupo uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.tem_papel('admin') or exists (select 1 from public.grupo_membros
    where grupo_id = p_grupo and user_id = (select auth.uid()) and funcao in ('lider', 'vice_lider') and status = 'ativo');
$$;

alter table public.escalas add column materiais jsonb not null default '[]' check (jsonb_typeof(materiais) = 'array');
alter table public.escalas drop constraint escalas_observacao_check;
alter table public.escalas add constraint escalas_observacao_check check (length(observacao) <= 1500);

-- p_materiais vazio (null) mantém o que já estava: o site antigo, ainda aberto num celular, não apaga nada.
drop function public.salvar_escala(uuid, uuid, date, time, text, text, jsonb);
create function public.salvar_escala(p_id uuid, p_grupo uuid, p_data date, p_hora time, p_titulo text, p_observacao text, p_itens jsonb, p_materiais jsonb default null)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
  v_id uuid := p_id;
  v_pessoas uuid[];
  v_item record;
  v_email text;
  v_user uuid;
  v_sem_conta text[] := '{}';
  v_quando text;
  v_materiais jsonb;
  v_n int;
begin
  if not public.pode_escalar(p_grupo) then
    raise exception 'Só o líder e o vice-líder montam a escala deste grupo' using errcode = '42501';
  end if;
  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) > 60 then
    raise exception 'A escala pode ter até 60 linhas';
  end if;
  if p_materiais is not null then
    if jsonb_typeof(p_materiais) <> 'array' or jsonb_array_length(p_materiais) > 30 then
      raise exception 'A escala pode ter até 30 músicas, links e arquivos';
    end if;
    -- O arquivo tem que ser da pasta deste grupo: é o que libera a leitura para os escalados.
    if exists (select 1 from jsonb_array_elements(p_materiais) m where
        coalesce(m ->> 'tipo', '') not in ('musica', 'link', 'arquivo')
        or length(coalesce(m ->> 'titulo', '')) not between 1 and 120 or length(coalesce(m ->> 'detalhe', '')) > 200
        or length(coalesce(m ->> 'url', '')) > 1000 or (nullif(m ->> 'url', '') is not null and m ->> 'url' !~* '^https?://')
        or (m ->> 'tipo' = 'link' and nullif(m ->> 'url', '') is null)
        or (m ->> 'tipo' = 'arquivo' and coalesce(m ->> 'arquivo', '') !~ ('^' || p_grupo::text || '/escalas/[0-9a-f-]{36}\.[a-z0-9]{2,4}$'))) then
      raise exception 'Confira as músicas, os links e os arquivos';
    end if;
    select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('tipo', m ->> 'tipo', 'titulo', m ->> 'titulo', 'detalhe', nullif(m ->> 'detalhe', ''),
        'url', nullif(m ->> 'url', ''), 'arquivo', case when m ->> 'tipo' = 'arquivo' then m ->> 'arquivo' end)) order by n), '[]')
      into v_materiais from jsonb_array_elements(p_materiais) with ordinality x(m, n);
  end if;
  -- Antes de trocar as linhas: senão a pessoa já escalada perderia a ligação ao salvar de novo.
  v_pessoas := array(select user_id from public.pessoas_da_escala(p_grupo));

  if v_id is null then
    insert into public.escalas (grupo_id, data, hora, titulo, observacao, materiais, criado_por)
    values (p_grupo, p_data, p_hora, trim(p_titulo), nullif(trim(p_observacao), ''), coalesce(v_materiais, '[]'), (select auth.uid())) returning id into v_id;
  else
    update public.escalas set data = p_data, hora = p_hora, titulo = trim(p_titulo),
      observacao = nullif(trim(p_observacao), ''), materiais = coalesce(v_materiais, materiais), atualizado_em = now()
    where id = v_id and grupo_id = p_grupo;
    if not found then raise exception 'Esta escala não existe mais'; end if;
    delete from public.escala_itens where escala_id = v_id;
  end if;

  for v_item in select value, ordinality from jsonb_array_elements(p_itens) with ordinality loop
    v_user := null;
    v_email := lower(nullif(trim(v_item.value ->> 'email'), ''));
    if v_email is not null then
      select u.id into v_user from auth.users u where lower(u.email) = v_email and u.email_confirmed_at is not null limit 1;
      if v_user is null then v_sem_conta := v_sem_conta || v_email; end if;
    elsif (v_item.value ->> 'user_id') is not null and (v_item.value ->> 'user_id')::uuid = any (v_pessoas) then
      v_user := (v_item.value ->> 'user_id')::uuid;
    end if;
    insert into public.escala_itens (escala_id, ordem, funcao, nome, user_id)
    values (v_id, v_item.ordinality, coalesce(trim(v_item.value ->> 'funcao'), ''), coalesce(trim(v_item.value ->> 'nome'), ''), v_user);
  end loop;

  -- Saiu da escala, ou a data já passou: o aviso some.
  delete from public.avisos a where a.escala_id = v_id
    and (p_data < (now() at time zone 'America/Sao_Paulo')::date
      or not exists (select 1 from public.escala_itens i where i.escala_id = v_id and i.user_id = a.user_id));
  if p_data >= (now() at time zone 'America/Sao_Paulo')::date then
    v_quando := to_char(p_data, 'DD/MM') || coalesce(' às ' || to_char(p_hora, 'HH24:MI'), '');
    select jsonb_array_length(materiais) into v_n from public.escalas where id = v_id;
    -- A quantidade de músicas e arquivos entra no texto: colocou mais, a pessoa é avisada de novo.
    insert into public.avisos (user_id, escala_id, titulo, texto, link)
    select i.user_id, v_id, 'Você foi escalado(a): ' || (select g.nome from public.grupos g where g.id = p_grupo),
           v_quando || ' · ' || trim(p_titulo) || coalesce(' · ' || nullif(string_agg(nullif(i.funcao, ''), ', ' order by i.ordem), ''), '')
             || case when v_n > 0 then ' · ' || v_n || case when v_n = 1 then ' item para ver' else ' itens para ver' end else '' end,
           '/perfil/escalas/' || v_id
    from public.escala_itens i where i.escala_id = v_id and i.user_id is not null group by i.user_id
    on conflict (user_id, escala_id) do update
      set titulo = excluded.titulo, texto = excluded.texto, link = excluded.link, lido_em = null, criado_em = now()
      where (public.avisos.titulo, public.avisos.texto) is distinct from (excluded.titulo, excluded.texto);
  end if;

  return jsonb_build_object('id', v_id, 'sem_conta', to_jsonb(v_sem_conta));
end $$;

-- Arquivos: ficam fechados na pasta do grupo. Quem está na escala abre, mesmo sem ser do grupo.
create function public.pode_ver_arquivo_escala(p_nome text) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.escalas e where e.grupo_id::text = split_part(p_nome, '/', 1)
    and e.materiais @> jsonb_build_array(jsonb_build_object('arquivo', p_nome)) and public.pode_ver_escala(e.id));
$$;
create function public.pode_guardar_arquivo_escala(p_nome text) returns boolean
language plpgsql stable security definer set search_path to '' as $$
begin
  if p_nome !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/escalas/[0-9a-f-]{36}\.(pdf|jpg|jpeg|png|webp|mp3|m4a|aac|ogg|wav|doc|docx|ppt|pptx)$' then return false; end if;
  return public.pode_escalar(split_part(p_nome, '/', 1)::uuid);
end $$;
create policy "grupos: escalados leem os arquivos da escala" on storage.objects for select to authenticated
  using (bucket_id = 'grupos' and public.pode_ver_arquivo_escala(name));
create policy "grupos: liderança envia arquivos da escala" on storage.objects for insert to authenticated
  with check (bucket_id = 'grupos' and public.pode_guardar_arquivo_escala(name));
create policy "grupos: liderança vê os arquivos que enviou" on storage.objects for select to authenticated
  using (bucket_id = 'grupos' and public.pode_guardar_arquivo_escala(name));
create policy "grupos: liderança apaga arquivos da escala" on storage.objects for delete to authenticated
  using (bucket_id = 'grupos' and public.pode_guardar_arquivo_escala(name));

-- A pessoa diz "sou deste grupo" e a liderança confirma.
create function public.pedir_grupo(p_grupo uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := (select auth.uid()); v_historia text;
begin
  if v_eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  if not exists (select 1 from public.grupos g where g.id = p_grupo and g.tipo <> 'igreja' and public.visivel(g.status, null)) then
    raise exception 'Este grupo não está aberto';
  end if;
  delete from public.grupo_membros where grupo_id = p_grupo and user_id = v_eu and status = 'saiu' returning historia into v_historia;
  insert into public.grupo_membros (grupo_id, user_id, funcao, status, historia)
  values (p_grupo, v_eu, 'integrante', 'pendente', v_historia) on conflict (grupo_id, user_id) do nothing;
end $$;
create function public.sair_do_grupo(p_grupo uuid) returns void
language sql security definer set search_path to '' as $$
  update public.grupo_membros set status = 'saiu'
  where grupo_id = p_grupo and user_id = (select auth.uid()) and funcao = 'integrante' and status in ('pendente', 'ativo');
$$;
create function public.pedidos_do_grupo(p_grupo uuid) returns table (user_id uuid, nome text)
language sql stable security definer set search_path to '' as $$
  select gm.user_id, coalesce(nullif(p.nome, ''), nullif(p.apelido, ''), 'Sem nome')
  from public.grupo_membros gm left join public.perfis p on p.id = gm.user_id
  where gm.grupo_id = p_grupo and gm.status = 'pendente' and public.pode_escalar(p_grupo) order by gm.criado_em;
$$;
create function public.responder_pedido_grupo(p_grupo uuid, p_pessoa uuid, p_aceitar boolean) returns void
language plpgsql security definer set search_path to '' as $$
declare v_historia text;
begin
  if not public.pode_escalar(p_grupo) then
    raise exception 'Só o líder e o vice-líder aceitam pessoas neste grupo' using errcode = '42501';
  end if;
  delete from public.grupo_membros where grupo_id = p_grupo and user_id = p_pessoa and status = 'pendente' returning historia into v_historia;
  if not found then raise exception 'Este pedido já foi respondido'; end if;
  if p_aceitar then
    insert into public.grupo_membros (grupo_id, user_id, funcao, status, historia) values (p_grupo, p_pessoa, 'integrante', 'ativo', v_historia);
    insert into public.avisos (user_id, titulo, texto, link)
    select p_pessoa, 'Você entrou no grupo ' || g.nome, 'Quando você for escalado(a), o aviso chega aqui.', '/perfil/grupos' from public.grupos g where g.id = p_grupo;
  end if;
  perform public.registrar_auditoria(case when p_aceitar then 'aceitar_no_grupo' else 'recusar_no_grupo' end, 'grupo_membros', p_pessoa::text, jsonb_build_object('grupo', p_grupo));
end $$;

do $$ declare f text; begin
  foreach f in array array['public.salvar_escala(uuid, uuid, date, time, text, text, jsonb, jsonb)', 'public.pode_ver_arquivo_escala(text)', 'public.pode_guardar_arquivo_escala(text)',
    'public.pedir_grupo(uuid)', 'public.sair_do_grupo(uuid)', 'public.pedidos_do_grupo(uuid)', 'public.responder_pedido_grupo(uuid, uuid, boolean)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

create or replace function public.lembretes_devidos(p_agora timestamptz default now())
returns table (user_id uuid, chave text, titulo text, texto text, link text)
language sql stable security definer set search_path to '' as $$
  with l as (
    -- Quem ligou os avisos no celular recebe as escalas dele; só não recebe quem desligou em Lembretes
    select a.user_id, coalesce(x.devocional, false) as devocional, x.devocional_hora, coalesce(x.cultos, false) as cultos, x.cultos_minutos,
      coalesce(x.escalas, true) as escalas, p_agora at time zone 'America/Sao_Paulo' as aqui
    from (select distinct ap.user_id from public.aparelhos ap where ap.user_id is not null) a left join public.lembretes x on x.user_id = a.user_id
  ), minha as (
    select l.user_id, l.aqui, e.id, e.data, e.hora, e.titulo, g.nome as grupo, string_agg(distinct nullif(i.funcao, ''), ', ') as funcoes
    from l join public.escala_itens i on i.user_id = l.user_id join public.escalas e on e.id = i.escala_id join public.grupos g on g.id = e.grupo_id
    where l.escalas and e.data between l.aqui::date and l.aqui::date + 1
    group by l.user_id, l.aqui, e.id, g.nome
  ), hora_escala as (
    select m.*, 'vespera' as qual, (m.data - 1) + time '18:00' as quando from minha m
    union all
    select m.*, 'dia', case when m.hora is null then m.data + time '08:00' else m.data + m.hora - make_interval(mins => public.minutos_antes_escala(m.hora)) end from minha m
  )
  select l.user_id, 'devocional:' || l.aqui::date, 'Devocional do dia', 'A palavra de hoje já está pronta. Separe um momento com Deus.', '/devocional'
  from l where l.devocional and l.aqui >= l.aqui::date + l.devocional_hora and l.aqui < l.aqui::date + l.devocional_hora + interval '20 minutes'
  union all
  select l.user_id, 'evento:' || e.id || ':' || extract(epoch from e.inicio)::bigint, e.titulo,
         case when (e.inicio at time zone 'America/Sao_Paulo')::date = l.aqui::date then 'Hoje' else 'Amanhã' end
           || to_char(e.inicio at time zone 'America/Sao_Paulo', '", às" HH24"h"MI') || coalesce(' · ' || nullif(e.local, ''), ''), '/agenda/' || e.slug
  from l join public.eventos e on e.inicio - make_interval(mins => l.cultos_minutos) > p_agora - interval '20 minutes'
     and e.inicio - make_interval(mins => l.cultos_minutos) <= p_agora
  where l.cultos and public.visivel(e.status, e.publicar_em)
    and (e.visibilidade = 'publico' or exists (select 1 from public.avisos a where a.evento_id = e.id and a.user_id = l.user_id))
  union all
  select h.user_id, 'escala:' || h.id || ':' || h.qual || ':' || h.quando,
         case h.qual when 'dia' then 'Hoje' else 'Amanhã' end || ' você está na escala',
         concat_ws(' · ', coalesce(h.funcoes, h.grupo), h.titulo, to_char(h.hora, 'HH24"h"MI')), '/perfil/escalas'
  from hora_escala h where h.aqui >= h.quando and h.aqui < h.quando + interval '20 minutes'
  union all
  -- Recado novo (entrou numa escala, reunião do grupo): avisa logo, mas nunca de madrugada
  select l.user_id, 'aviso:' || a.id || ':' || extract(epoch from a.criado_em)::bigint, a.titulo, coalesce(a.texto, ''), coalesce(a.link, '/avisos')
  from l join public.avisos a on a.user_id = l.user_id
  where a.lido_em is null and a.criado_em > p_agora - interval '12 hours' and l.aqui::time between '07:00' and '22:00'
    and ((a.escala_id is not null and l.escalas) or (a.evento_id is not null and l.cultos));
$$;

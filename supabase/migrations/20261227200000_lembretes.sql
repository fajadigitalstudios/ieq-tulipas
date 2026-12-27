-- =====================================================================
-- Lembretes: devocional do dia, cultos e eventos, e escalas.
-- Tudo começa desligado; a pessoa liga só o que quiser.
--   lembretes          = o que cada pessoa escolheu (o token abre a agenda do celular com as escalas dela)
--   aparelhos          = os celulares que recebem o aviso na tela
--   lembretes_enviados = para não avisar a mesma coisa duas vezes
-- =====================================================================
create extension if not exists pg_net;

create table public.lembretes (
  user_id         uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  devocional      boolean not null default false,
  devocional_hora time not null default '07:00',
  cultos          boolean not null default false,
  cultos_minutos  int not null default 60 check (cultos_minutos in (30, 60, 120, 1440)),
  escalas         boolean not null default false,
  token           uuid not null unique default gen_random_uuid()
);
alter table public.lembretes enable row level security;
create policy "lembretes: dono" on public.lembretes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.lembretes from anon, authenticated;
grant select, delete on public.lembretes to authenticated;
-- O token fica de fora: ele é sempre sorteado pelo banco
grant insert (user_id, devocional, devocional_hora, cultos, cultos_minutos, escalas),
      update (user_id, devocional, devocional_hora, cultos, cultos_minutos, escalas) on public.lembretes to authenticated;

create table public.aparelhos (
  endpoint  text primary key check (length(endpoint) <= 1000 and endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  user_id   uuid not null references auth.users (id) on delete cascade,
  p256dh    text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth      text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  criado_em timestamptz not null default now()
);
create index aparelhos_user on public.aparelhos (user_id);
alter table public.aparelhos enable row level security;
create policy "aparelhos: dono" on public.aparelhos for delete to authenticated using (user_id = (select auth.uid()));
create policy "aparelhos: dono lê" on public.aparelhos for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.aparelhos from anon, authenticated;
grant select, delete on public.aparelhos to authenticated;

/* Liga este celular à conta. Se era de outra conta, passa a ser só desta. Até 10 por pessoa. */
create function public.salvar_aparelho(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := (select auth.uid());
begin
  if v_eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  insert into public.aparelhos (endpoint, user_id, p256dh, auth) values (p_endpoint, v_eu, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, criado_em = now();
  delete from public.aparelhos where user_id = v_eu
    and endpoint not in (select endpoint from public.aparelhos where user_id = v_eu order by criado_em desc limit 10);
end $$;

create table public.lembretes_enviados (
  user_id   uuid not null references auth.users (id) on delete cascade,
  chave     text not null,
  criado_em timestamptz not null default now(),
  primary key (user_id, chave)
);
alter table public.lembretes_enviados enable row level security;
revoke all on public.lembretes_enviados from anon, authenticated;

-- A assinatura dos avisos: a função "lembretes" sorteia o par na primeira vez. O celular só precisa da parte pública.
create table public.chave_avisos (
  id      boolean primary key default true check (id),
  publica text,
  privada jsonb,
  segredo uuid not null default gen_random_uuid()
);
insert into public.chave_avisos default values;
alter table public.chave_avisos enable row level security;
create policy "chave_avisos: parte pública" on public.chave_avisos for select to authenticated using (true);
revoke all on public.chave_avisos from anon, authenticated;
grant select (publica) on public.chave_avisos to authenticated;

/* Quantos minutos antes avisar no dia da escala: 3 horas, sem acordar ninguém antes das 7h, e no mínimo 1 hora. */
create function public.minutos_antes_escala(p_hora time) returns int language sql immutable set search_path to '' as $$
  select least(180, greatest(60, extract(epoch from p_hora)::int / 60 - 420));
$$;

/* O que já está na hora de avisar. Aceita até 20 minutos de atraso. */
create function public.lembretes_devidos(p_agora timestamptz default now())
returns table (user_id uuid, chave text, titulo text, texto text, link text)
language sql stable security definer set search_path to '' as $$
  with l as (
    select x.*, p_agora at time zone 'America/Sao_Paulo' as aqui
    from public.lembretes x where exists (select 1 from public.aparelhos a where a.user_id = x.user_id)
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

/* Separa o que falta avisar, marca como enviado e devolve com os aparelhos. Só a função "lembretes" usa. */
-- shortcut: até 400 avisos por vez (a cada 5 minutos); se a igreja passar disso no mesmo horário, chamar mais de uma vez
create function public.reservar_lembretes() returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v jsonb;
begin
  delete from public.lembretes_enviados where criado_em < now() - interval '40 days';
  with d as materialized (
    select x.* from public.lembretes_devidos() x
    where not exists (select 1 from public.lembretes_enviados e where e.user_id = x.user_id and e.chave = x.chave) limit 400
  ), novos as (
    insert into public.lembretes_enviados (user_id, chave) select d.user_id, d.chave from d on conflict do nothing returning user_id, chave
  )
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', a.endpoint, 'p256dh', a.p256dh, 'auth', a.auth,
           'aviso', jsonb_build_object('titulo', d.titulo, 'texto', d.texto, 'link', d.link, 'chave', d.chave))), '[]')
    into v from novos n join d using (user_id, chave) join public.aparelhos a on a.user_id = d.user_id;
  return v;
end $$;

/* Roda a cada 5 minutos: só chama a função quando há o que avisar (ou para sortear a chave na primeira vez). */
create function public.chamar_lembretes() returns void
language plpgsql security definer set search_path to '' as $$
begin
  if exists (select 1 from public.chave_avisos where privada is null)
     or exists (select 1 from public.lembretes_devidos() x where not exists
         (select 1 from public.lembretes_enviados e where e.user_id = x.user_id and e.chave = x.chave)) then
    perform net.http_post(
      url := 'https://fuhzlyxgkxhhlwgumnad.supabase.co/functions/v1/lembretes',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-segredo', (select segredo from public.chave_avisos)),
      body := '{}'::jsonb, timeout_milliseconds := 20000);
  end if;
end $$;

/* Escalas para a agenda do celular. O endereço da agenda não tem login: quem abre é o token, só com a opção ligada. */
create function public.escalas_da_agenda(p_token uuid) returns jsonb
language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'titulo', t.titulo, 'data', t.data, 'hora', t.hora, 'observacao', t.observacao, 'grupo', t.grupo, 'funcoes', t.funcoes)), '[]')
  from (
    select e.id, e.titulo, e.data, e.hora, e.observacao, g.nome as grupo, array_agg(distinct i.funcao) as funcoes
    from public.lembretes l join public.escala_itens i on i.user_id = l.user_id join public.escalas e on e.id = i.escala_id join public.grupos g on g.id = e.grupo_id
    where l.token = p_token and l.escalas and e.data >= (now() at time zone 'America/Sao_Paulo')::date - 1
    group by e.id, g.nome order by e.data limit 60) t;
$$;

revoke execute on function public.lembretes_devidos(timestamptz), public.reservar_lembretes(), public.chamar_lembretes(), public.minutos_antes_escala(time),
  public.salvar_aparelho(text, text, text), public.escalas_da_agenda(uuid) from public, anon, authenticated;
grant execute on function public.salvar_aparelho(text, text, text) to authenticated;
grant execute on function public.escalas_da_agenda(uuid) to anon, authenticated;
grant execute on function public.reservar_lembretes() to service_role;
grant select, update on public.chave_avisos to service_role;
grant select, delete on public.aparelhos to service_role;

select cron.schedule('lembretes', '*/5 * * * *', 'select public.chamar_lembretes()');

update public.paginas set corpo = replace(replace(corpo, '## Negócios do bairro no guia', '**Lembretes, só se você ligar:** guardamos o que você quer receber, o horário e um endereço técnico do seu celular, usado só para mostrar o aviso na tela. Quem entrega o aviso é o Google, a Apple, a Mozilla ou a Microsoft, conforme o aparelho, e o texto vai protegido. Se você assinar a agenda do celular, o endereço dela é só seu: não passe para outras pessoas. Você desliga tudo na página [Lembretes](/lembretes).

## Negócios do bairro no guia'), 'Versão de 22 de dezembro de 2026', 'Versão de 27 de dezembro de 2026')
where slug = 'privacidade';

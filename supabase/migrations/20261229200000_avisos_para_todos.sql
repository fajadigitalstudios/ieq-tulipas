-- =====================================================================
-- Avisos na tela para todo mundo que aceitar, com ou sem conta:
-- devocional do dia (7h), matéria nova do blog, culto novo em vídeo e evento novo na agenda.
--   novidades = o que já saiu (o que já existe hoje entra calado, só o que vier depois avisa)
-- E uma visita automática a cada 4 minutos, para o servidor do site não dormir.
-- =====================================================================
create table public.novidades (
  id        bigint generated always as identity primary key,
  chave     text not null unique,
  titulo    text not null,
  texto     text not null,
  link      text not null,
  avisar    boolean not null,
  criado_em timestamptz not null default now()
);
alter table public.novidades enable row level security;
revoke all on public.novidades from anon, authenticated;

-- Sem conta, user_id fica vazio. ultima_novidade: até onde este celular já foi avisado
alter table public.aparelhos alter column user_id drop not null, add column ultima_novidade bigint not null default 0;

/* Liga este celular. Com conta, também recebe os lembretes dela; sem conta, só as novidades da igreja. */
create or replace function public.salvar_aparelho(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := (select auth.uid());
begin
  -- Sem login, qualquer um chama: teto para ninguém encher o banco
  if v_eu is null and (select count(*) from public.aparelhos where user_id is null and criado_em > now() - interval '1 hour') >= 2000 then
    raise exception 'Muitos pedidos. Tente mais tarde.' using errcode = '54000';
  end if;
  insert into public.aparelhos (endpoint, user_id, p256dh, auth, ultima_novidade)
  values (p_endpoint, v_eu, p_p256dh, p_auth, coalesce((select max(id) from public.novidades), 0))
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, criado_em = now();
  if v_eu is not null then
    delete from public.aparelhos where user_id = v_eu
      and endpoint not in (select endpoint from public.aparelhos where user_id = v_eu order by criado_em desc limit 10);
  end if;
end $$;

/* Desliga este celular. O endereço é secreto: só o próprio aparelho sabe o dele. */
create function public.tirar_aparelho(p_endpoint text) returns void language sql security definer set search_path to '' as $$
  delete from public.aparelhos where endpoint = p_endpoint;
$$;

/* Anota o que saiu de novo. Só entre 7h e 21h30: o que cair de madrugada avisa de manhã. Um aviso por assunto de cada vez. */
create function public.juntar_novidades(p_agora timestamptz default now()) returns void
language plpgsql security definer set search_path to '' as $$
declare v_aqui timestamp := p_agora at time zone 'America/Sao_Paulo';
begin
  if v_aqui::time not between '07:00' and '21:30' then return; end if;
  if v_aqui::time < '12:00' then
    insert into public.novidades (chave, titulo, texto, link, avisar)
    values ('devocional:' || v_aqui::date, 'Devocional do dia', 'A palavra de hoje já está pronta. Separe um momento com Deus.', '/devocional', true) on conflict do nothing;
  end if;
  with itens as (
    select 'blog' as tipo, 'blog:' || n.id as chave, 'Novo no blog' as titulo, n.titulo as texto, '/blog/' || n.slug as link, n.publicado_em as quando, n.publicado_em > p_agora - interval '3 days' as recente
    from public.noticias n where n.status = 'publicado' and n.publicado_em <= p_agora
    union all
    -- Vídeo antigo cadastrado agora entra calado
    select 'culto', 'culto:' || p.id, 'Culto novo para assistir', p.titulo, '/assistir/' || p.slug, p.data::timestamptz, p.data >= v_aqui::date - 14
    from public.pregacoes p where public.visivel(p.status, p.publicar_em) and not p.demo and p.grupo_id is null and p.midia_url is not null
    union all
    -- Os cultos de toda semana entram sozinhos na agenda e não contam como novidade
    select 'evento', 'evento:' || e.id, 'Novo na agenda', e.titulo || to_char(e.inicio at time zone 'America/Sao_Paulo', '", dia" DD/MM", às" HH24"h"MI'), '/agenda/' || e.slug, e.inicio, true
    from public.eventos e where public.visivel(e.status, e.publicar_em) and e.visibilidade = 'publico' and not e.demo and e.inicio > p_agora and e.slug !~ '^culto-\d{4}-\d{2}-\d{2}-'
  )
  insert into public.novidades (chave, titulo, texto, link, avisar)
  select i.chave, i.titulo, i.texto, i.link, i.recente and row_number() over (partition by i.tipo order by i.recente desc, i.quando desc) = 1
  from itens i where not exists (select 1 from public.novidades n where n.chave = i.chave)
  on conflict do nothing;
end $$;

/* Celulares que ainda não receberam a última novidade. */
create function public.falta_novidade() returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.aparelhos where ultima_novidade < (select max(id) from public.novidades where avisar));
$$;

-- shortcut: 300 celulares por vez (a cada 5 minutos); se passar de uns 2 mil celulares, chamar mais de uma vez
create or replace function public.reservar_lembretes() returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v jsonb; v_nov jsonb; v_max bigint;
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

  select max(id) into v_max from public.novidades where avisar;
  with alvo as materialized (
    select * from public.aparelhos where ultima_novidade < v_max limit 300 for update skip locked
  ), marcados as (
    update public.aparelhos a set ultima_novidade = v_max from alvo where a.endpoint = alvo.endpoint
  )
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', a.endpoint, 'p256dh', a.p256dh, 'auth', a.auth, 'ttl', 43200,
           'aviso', jsonb_build_object('titulo', n.titulo, 'texto', n.texto, 'link', n.link, 'chave', n.chave))), '[]')
    into v_nov from alvo a join public.novidades n on n.id > a.ultima_novidade and n.avisar and n.criado_em > now() - interval '12 hours'
    -- Quem escolheu outro horário para o devocional recebe só no horário dele
    where not (n.chave like 'devocional:%' and exists (select 1 from public.lembretes l where l.user_id = a.user_id and l.devocional));
  return v || v_nov;
end $$;

create or replace function public.chamar_lembretes() returns void
language plpgsql security definer set search_path to '' as $$
begin
  perform public.juntar_novidades();
  if exists (select 1 from public.chave_avisos where privada is null) or public.falta_novidade()
     or exists (select 1 from public.lembretes_devidos() x where not exists
         (select 1 from public.lembretes_enviados e where e.user_id = x.user_id and e.chave = x.chave)) then
    perform net.http_post(
      url := 'https://fuhzlyxgkxhhlwgumnad.supabase.co/functions/v1/lembretes',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-segredo', (select segredo from public.chave_avisos)),
      body := '{}'::jsonb, timeout_milliseconds := 20000);
  end if;
end $$;

revoke execute on function public.juntar_novidades(timestamptz), public.falta_novidade(), public.tirar_aparelho(text) from public, anon, authenticated;
grant execute on function public.salvar_aparelho(text, text, text), public.tirar_aparelho(text) to anon, authenticated;
create policy "chave_avisos: parte pública sem conta" on public.chave_avisos for select to anon using (true);
grant select (publica) on public.chave_avisos to anon;

-- O que já está no site hoje não vira aviso. Roda como se fosse meio-dia, para valer a qualquer hora
select public.juntar_novidades(((now() at time zone 'America/Sao_Paulo')::date + time '12:00') at time zone 'America/Sao_Paulo');
update public.novidades set avisar = false;

-- Sem visita por uns minutos, o servidor dorme e o primeiro toque demora cerca de 3 segundos
select cron.schedule('acordar-site', '*/4 * * * *', $$select status from extensions.http_get('https://ieq-tulipas.vercel.app/')$$);

update public.paginas set corpo = replace(replace(corpo,
  '**Lembretes, só se você ligar:** guardamos o que você quer receber, o horário e um endereço técnico do seu celular, usado só para mostrar o aviso na tela.',
  '**Avisos e lembretes, só se você aceitar:** guardamos um endereço técnico do seu celular, usado só para mostrar o aviso na tela. Sem conta, ele fica sem o seu nome. Com conta, guardamos também o que você quer lembrar e o horário.'),
  'Versão de 27 de dezembro de 2026', 'Versão de 29 de dezembro de 2026')
where slug = 'privacidade';

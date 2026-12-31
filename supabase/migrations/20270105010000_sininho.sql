-- =====================================================================
-- Sininho no topo do site: as novidades da igreja e do site, para qualquer pessoa,
-- com ou sem conta. Cada celular escolhe os assuntos que não quer receber.
-- O começo da chave da novidade diz o assunto: devocional, blog, culto, evento ou site.
-- =====================================================================
alter table public.aparelhos add column calados text[] not null default '{}'
  check (calados <@ array['devocional', 'blog', 'culto', 'evento', 'site']);

/** O que o sininho mostra: só o que já é público. Do devocional, só o último. */
create function public.novidades_do_sino() returns table (id bigint, tipo text, titulo text, texto text, link text, criado_em timestamptz)
language sql stable security definer set search_path to '' as $$
  select n.id, split_part(n.chave, ':', 1), n.titulo, n.texto, n.link, n.criado_em
  from public.novidades n
  where n.criado_em > now() - interval '30 days' and (n.avisar or n.chave like 'site:%')
    and (n.chave not like 'devocional:%' or n.id = (select max(d.id) from public.novidades d where d.chave like 'devocional:%'))
  order by n.criado_em desc, n.id desc limit 40;
$$;

/* O endereço é secreto: só o próprio aparelho sabe o dele. */
create function public.calar_novidades(p_endpoint text, p_calados text[]) returns void language sql security definer set search_path to '' as $$
  update public.aparelhos set calados = coalesce(p_calados, '{}') where endpoint = p_endpoint;
$$;

revoke execute on function public.novidades_do_sino(), public.calar_novidades(text, text[]) from public;
grant execute on function public.novidades_do_sino(), public.calar_novidades(text, text[]) to anon, authenticated;

-- Igual à de antes; só deixa de mandar o assunto que o celular calou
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
    where not (split_part(n.chave, ':', 1) = any (a.calados))
      and not (n.chave like 'devocional:%' and exists (select 1 from public.lembretes l where l.user_id = a.user_id and l.devocional));
  return v || v_nov;
end $$;

update public.paginas set corpo = replace(corpo, 'Sem conta, ele fica sem o seu nome.', 'Guardamos com ele os assuntos que você desligou no sininho. Sem conta, ele fica sem o seu nome.')
where slug = 'privacidade';

-- Quem foi escalado responde "Vou" ou "Não posso". Só a própria pessoa e a liderança do grupo veem a resposta.
-- Fica fora de escala_itens porque salvar a escala recria as linhas.
create table public.escala_respostas (
  escala_id uuid not null references public.escalas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vai boolean not null,
  respondido_em timestamptz not null default now(),
  primary key (escala_id, user_id)
);
create index escala_respostas_pessoa on public.escala_respostas (user_id);
alter table public.escala_respostas enable row level security;
revoke all on public.escala_respostas from anon, authenticated;
grant select on public.escala_respostas to authenticated;
create policy "escala_respostas: a pessoa e a liderança" on public.escala_respostas for select to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.escalas e where e.id = escala_id and public.pode_escalar(e.grupo_id)));

-- Mudou o dia ou a hora: a resposta antiga não vale mais.
create function public.limpar_respostas_escala() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  delete from public.escala_respostas where escala_id = new.id;
  return null;
end $$;
create trigger limpar_respostas_escala after update on public.escalas
  for each row when ((old.data, old.hora) is distinct from (new.data, new.hora)) execute function public.limpar_respostas_escala();

create function public.responder_escala(p_escala uuid, p_vai boolean) returns void
language plpgsql security definer set search_path to '' as $$
declare
  v_eu uuid := (select auth.uid());
  e record;
  v_antes boolean;
  v_nome text;
  v_link text := '/painel/escalas/montar?id=' || p_escala;
begin
  select x.data, x.hora, x.titulo, x.grupo_id, x.criado_por, g.nome as grupo into e
  from public.escalas x join public.grupos g on g.id = x.grupo_id
  where x.id = p_escala and exists (select 1 from public.escala_itens i where i.escala_id = x.id and i.user_id = v_eu);
  if not found then raise exception 'Você não está mais nesta escala'; end if;
  if e.data < (now() at time zone 'America/Sao_Paulo')::date then raise exception 'Esta escala já passou'; end if;

  select vai into v_antes from public.escala_respostas where escala_id = p_escala and user_id = v_eu;
  insert into public.escala_respostas (escala_id, user_id, vai) values (p_escala, v_eu, p_vai)
  on conflict (escala_id, user_id) do update set vai = excluded.vai, respondido_em = now();

  -- A liderança só é avisada quando alguém não pode, ou quando essa pessoa volta atrás.
  if p_vai is not distinct from v_antes or (p_vai and v_antes is null) then return; end if;
  select coalesce(nullif(p.nome, ''), nullif(p.apelido, ''), 'Uma pessoa') into v_nome from public.perfis p where p.id = v_eu;
  v_nome := coalesce(v_nome, 'Uma pessoa');
  delete from public.avisos where link = v_link and titulo in (v_nome || ' não pode ir', v_nome || ' agora pode ir');
  insert into public.avisos (user_id, titulo, texto, link)
  select l.user_id, v_nome || case when p_vai then ' agora pode ir' else ' não pode ir' end,
         e.grupo || ' · ' || to_char(e.data, 'DD/MM') || coalesce(' às ' || to_char(e.hora, 'HH24:MI'), '') || ' · ' || e.titulo, v_link
  from (
    select gm.user_id from public.grupo_membros gm where gm.grupo_id = e.grupo_id and gm.funcao in ('lider', 'vice_lider') and gm.status = 'ativo'
    union
    -- O super admin que montou a escala no lugar de um líder que ainda não existe
    select pu.user_id from public.papeis_usuarios pu where pu.user_id = e.criado_por and pu.papel::text = 'admin'
  ) l where l.user_id <> v_eu;
end $$;
revoke execute on function public.responder_escala(uuid, boolean), public.limpar_respostas_escala() from public, anon;
grant execute on function public.responder_escala(uuid, boolean) to authenticated;
revoke execute on function public.limpar_respostas_escala() from authenticated;

-- Quem disse que não pode deixa de receber "você está na escala"; e o recado para a liderança chega no celular.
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
      and not exists (select 1 from public.escala_respostas r where r.escala_id = e.id and r.user_id = l.user_id and not r.vai)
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
    and (((a.escala_id is not null or a.link like '/painel/escalas/%') and l.escalas) or (a.evento_id is not null and l.cultos));
$$;

create or replace function public.escalas_da_agenda(p_token uuid) returns jsonb
language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'titulo', t.titulo, 'data', t.data, 'hora', t.hora, 'observacao', t.observacao, 'grupo', t.grupo, 'funcoes', t.funcoes)), '[]')
  from (
    select e.id, e.titulo, e.data, e.hora, e.observacao, g.nome as grupo, array_agg(distinct i.funcao) as funcoes
    from public.lembretes l join public.escala_itens i on i.user_id = l.user_id join public.escalas e on e.id = i.escala_id join public.grupos g on g.id = e.grupo_id
    where l.token = p_token and l.escalas and e.data >= (now() at time zone 'America/Sao_Paulo')::date - 1
      and not exists (select 1 from public.escala_respostas r where r.escala_id = e.id and r.user_id = l.user_id and not r.vai)
    group by e.id, g.nome order by e.data limit 60) t;
$$;

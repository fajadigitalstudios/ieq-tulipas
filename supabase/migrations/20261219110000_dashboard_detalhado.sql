-- Dashboard detalhado (só super admin): cursos e aulas, páginas com tempo, e o caminho das visitas. Sempre sem nomes.

-- Cada página vista com o tempo até a próxima página da mesma visita (pausas de mais de 30 min não contam).
create function public.acessos_com_tempo(p_ini timestamptz)
returns table (id bigint, criado_em timestamptz, caminho text, secao text, titulo text, visitante text, sessao text, aparelho text, origem text, seg int)
language sql stable set search_path = '' as $$
  select x.id, x.criado_em, x.caminho, x.secao, x.titulo, x.visitante, x.sessao, x.aparelho, x.origem,
         case when x.sessao is not null and x.prox - x.criado_em <= interval '30 minutes' then round(extract(epoch from x.prox - x.criado_em))::int end
  from (select a.*, lead(a.criado_em) over (partition by a.sessao order by a.criado_em, a.id) prox
        from public.acessos a where a.criado_em >= p_ini) x;
$$;
revoke execute on function public.acessos_com_tempo(timestamptz) from public, anon, authenticated;

create function public.inicio_periodo(p_dias int) returns timestamptz
language sql stable set search_path = '' as $$
  select (((now() at time zone 'America/Sao_Paulo')::date - (greatest(1, least(coalesce(p_dias, 7), 365)) - 1))::timestamp) at time zone 'America/Sao_Paulo';
$$;
revoke execute on function public.inicio_periodo(int) from public, anon, authenticated;

create function public.painel_paginas(p_dias int default 7, p_secao text default null, p_aparelho text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins veem os acessos' using errcode = '42501'; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(y) order by y.n desc, y.caminho), '[]') from (
      select t.caminho, t.secao, (array_agg(t.titulo order by t.criado_em desc) filter (where t.titulo is not null))[1] titulo,
             count(*) n, count(distinct t.visitante) v, round(avg(t.seg))::int seg,
             count(*) filter (where t.sessao is not null and t.seg is null) saidas, count(t.sessao) com_visita
      from public.acessos_com_tempo(public.inicio_periodo(p_dias)) t
      where (p_secao is null or t.secao = p_secao) and (p_aparelho is null or t.aparelho = p_aparelho)
      group by 1, 2 order by 4 desc, 1 limit 150) y);
end $$;

create function public.painel_cursos(p_dias int default 7, p_aparelho text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins veem os acessos' using errcode = '42501'; end if;
  return (
    with au as materialized (
      select a.id, a.curso_id, a.slug, a.titulo, row_number() over (partition by a.curso_id order by m.ordem, a.ordem, a.id)::int pos
      from public.aulas a join public.modulos m on m.id = a.modulo_id
    ),
    v as materialized (
      select c.id curso_id, split_part(t.caminho, '/', 6) parte, coalesce(t.visitante, t.sessao) pessoa, t.seg, t.criado_em
      from public.acessos_com_tempo(public.inicio_periodo(p_dias)) t
      join public.cursos c on c.slug = split_part(t.caminho, '/', 5)
      where t.caminho like '/estudar/trilhas/curso/%' and (p_aparelho is null or t.aparelho = p_aparelho)
    ),
    -- Até onde cada aparelho foi: 0 = só a página do curso
    longe as materialized (
      select v.curso_id, v.pessoa, coalesce(max(au.pos), 0) pos, bool_or(v.parte = 'prova') prova
      from v left join au on au.curso_id = v.curso_id and au.slug = v.parte
      where v.pessoa is not null group by 1, 2
    ),
    -- Contas inscritas (desde o começo): só contagens
    conta as materialized (
      select mt.curso_id, mt.user_id, coalesce(max(au.pos), 0) pos, count(au.id) feitas
      from public.matriculas mt
      left join public.progresso_aulas p on p.curso_id = mt.curso_id and p.user_id = mt.user_id and p.concluida
      left join au on au.id = p.aula_id
      group by 1, 2
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'slug', c.slug, 'titulo', c.titulo, 'trilha', tr.slug, 'trilha_titulo', tr.titulo, 'categoria', tr.categoria, 'para_quem', c.para_quem,
      'pessoas', x.pessoas, 'acessos', x.acessos, 'ultimo', x.ultimo,
      'so_pagina', (select count(*) from longe l where l.curso_id = c.id and l.pos = 0 and not l.prova),
      'prova', (select count(*) from longe l where l.curso_id = c.id and l.prova),
      'inscritos', x.inscritos,
      'inscritos_sem_aula', (select count(*) from conta k where k.curso_id = c.id and k.feitas = 0),
      'terminaram', (select count(*) from conta k where k.curso_id = c.id and k.feitas > 0 and k.feitas >= (select count(*) from au where au.curso_id = c.id)),
      'certificados', (select count(*) from public.certificados ce where ce.curso_id = c.id),
      'provas_feitas', (select count(*) from public.quiz_tentativas q join public.quizzes z on z.id = q.quiz_id where z.curso_id = c.id),
      'nota_media', (select round(avg(100.0 * q.acertos / nullif(q.total, 0)))::int from public.quiz_tentativas q join public.quizzes z on z.id = q.quiz_id where z.curso_id = c.id),
      'aulas', (select coalesce(jsonb_agg(jsonb_build_object(
          'slug', au.slug, 'titulo', au.titulo, 'pos', au.pos,
          'pessoas', (select count(distinct v.pessoa) from v where v.curso_id = c.id and v.parte = au.slug),
          'acessos', (select count(*) from v where v.curso_id = c.id and v.parte = au.slug),
          'seg', (select round(avg(v.seg))::int from v where v.curso_id = c.id and v.parte = au.slug),
          'ate_aqui', (select count(*) from longe l where l.curso_id = c.id and l.pos = au.pos),
          'concluiram', (select count(*) from public.progresso_aulas p where p.aula_id = au.id and p.concluida),
          'inscritos_ate_aqui', (select count(*) from conta k where k.curso_id = c.id and k.pos = au.pos)
        ) order by au.pos), '[]') from au where au.curso_id = c.id)
    ) order by x.pessoas desc, x.acessos desc, x.inscritos desc, c.titulo), '[]')
    from public.cursos c join public.trilhas tr on tr.id = c.trilha_id
    cross join lateral (
      select (select count(distinct v.pessoa) from v where v.curso_id = c.id) pessoas,
             (select count(*) from v where v.curso_id = c.id) acessos,
             (select max(v.criado_em) from v where v.curso_id = c.id) ultimo,
             (select count(*) from public.matriculas mt where mt.curso_id = c.id) inscritos) x
    where x.acessos > 0 or x.inscritos > 0);
end $$;

-- As últimas visitas, passo a passo. Sem nome, sem código do aparelho e só com a hora cheia.
create function public.painel_visitas(p_dias int default 7, p_secao text default null, p_aparelho text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins veem os acessos' using errcode = '42501'; end if;
  return (
    with t as materialized (
      select z.*, row_number() over (partition by z.sessao order by z.criado_em, z.id) passo
      from public.acessos_com_tempo(public.inicio_periodo(p_dias)) z where z.sessao is not null and (p_aparelho is null or z.aparelho = p_aparelho)
    ),
    s as (
      select sessao, min(criado_em) ini, count(*) n, sum(seg) seg, min(aparelho) aparelho, (array_agg(origem) filter (where origem is not null))[1] origem
      from t group by 1 having p_secao is null or bool_or(secao = p_secao) order by 2 desc limit 40
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'hora', date_trunc('hour', s.ini), 'n', s.n, 'seg', s.seg, 'aparelho', s.aparelho, 'origem', s.origem,
      -- Oração, testemunho e conta: só a parte do site, nunca qual página
      'passos', (select jsonb_agg(jsonb_build_object('secao', t.secao, 'seg', t.seg,
          'caminho', case when t.secao in ('oracoes', 'conta') then null else t.caminho end,
          'titulo', case when t.secao in ('oracoes', 'conta') then null else t.titulo end) order by t.passo)
        from t where t.sessao = s.sessao and t.passo <= 40)
    ) order by s.ini desc), '[]') from s);
end $$;

revoke execute on function public.painel_paginas(int, text, text), public.painel_cursos(int, text), public.painel_visitas(int, text, text) from public, anon;
grant execute on function public.painel_paginas(int, text, text), public.painel_cursos(int, text), public.painel_visitas(int, text, text) to authenticated;

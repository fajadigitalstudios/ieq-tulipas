-- Acessos do site: contagem anônima (sem nome, conta, e-mail ou IP) e resumo para o painel do super admin.

create table public.acessos (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  caminho text not null,
  secao text not null,
  titulo text,
  -- Códigos aleatórios criados no aparelho; vazios na Área Kids
  visitante text,
  sessao text,
  aparelho text not null default 'outro',
  -- Só na primeira página da visita: de onde a pessoa veio
  origem text
);
create index acessos_criado_em on public.acessos (criado_em desc);
create index acessos_sessao on public.acessos (sessao, criado_em desc);
alter table public.acessos enable row level security;
revoke all on public.acessos from anon, authenticated;
comment on table public.acessos is 'Contagem anônima de páginas vistas. Entra só por registrar_acesso() e sai só por painel_acessos() (super admin).';

create function public.secao_do_site(p text) returns text
language sql immutable set search_path = '' as $$
  select case
    when p = '/' or p = '/hoje' then 'inicio'
    when p ~ '^/kids' then 'kids'
    when p ~ '^/assistir/(louvores|playlists)' then 'louvores'
    when p ~ '^/assistir' then 'mensagens'
    when p ~ '^/estudar/biblia' then 'biblia'
    when p ~ '^/estudar/planos' or p ~ '^/devocional' then 'devocional'
    when p ~ '^/estudar/trilhas' or p ~ '^/certificado' then 'trilhas'
    when p ~ '^/estudar/(jogos|quiz)' then 'jogos'
    when p ~ '^/estudar' or p ~ '^/downloads' then 'estudar'
    when p ~ '^/agenda' then 'agenda'
    when p ~ '^/fotos' then 'fotos'
    when p ~ '^/(blog|avisos)' then 'blog'
    when p ~ '^/igreja/grupos' then 'grupos'
    when p ~ '^/igreja/empresarios' then 'empresarios'
    when p ~ '^/igreja/contribua' then 'contribua'
    when p ~ '^/(oracoes|testemunhos)' then 'oracoes'
    when p ~ '^/(igreja|sou-novo|contato)' then 'igreja'
    when p ~ '^/(perfil|entrar|cadastro)' then 'conta'
    else 'outros'
  end;
$$;

create function public.registrar_acesso(p_caminho text, p_titulo text, p_visitante text, p_sessao text, p_aparelho text, p_origem text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  c text := left(regexp_replace(split_part(split_part(coalesce(p_caminho, ''), '?', 1), '#', 1), '/+$', ''), 200);
  t text := nullif(left(btrim(coalesce(p_titulo, '')), 120), '');
  v text := case when p_visitante ~ '^[a-z0-9-]{8,40}$' then p_visitante end;
  s text := case when p_sessao ~ '^[a-z0-9-]{8,40}$' then p_sessao end;
  o text := case when lower(p_origem) ~ '^[a-z0-9.-]{3,80}$' then lower(p_origem) end;
begin
  if c = '' then c := '/'; end if;
  if c !~ '^/[a-zA-Z0-9/_.%~-]*$' or c ~ '^/(painel|api|redefinir-senha|esqueci-senha)' then return; end if;
  -- Páginas pessoais: fica só a parte do site, nunca qual documento, conversa, certificado ou sentimento
  if c ~ '^/(certificado|contato/mensagens|estudar/meus-documentos|devocional/como-estou|perfil|igreja/empresarios/meu)(/|$)' then
    c := substring(c from '^/(?:certificado|contato/mensagens|estudar/meus-documentos|devocional/como-estou|perfil|igreja/empresarios/meu)');
    t := null;
  end if;
  -- Crianças: conta a página, sem nenhum código de aparelho
  if c ~ '^/kids' then v := null; s := null; end if;
  -- Trava contra robôs e abuso
  if s is not null and (select count(*) from public.acessos a where a.sessao = s and a.criado_em > now() - interval '5 minutes') >= 60 then return; end if;
  if (select count(*) from public.acessos a where a.criado_em > now() - interval '5 minutes') >= 3000 then return; end if;

  insert into public.acessos (caminho, secao, titulo, visitante, sessao, aparelho, origem)
  values (c, public.secao_do_site(c), t, v, s, case when p_aparelho in ('celular', 'tablet', 'computador') then p_aparelho else 'outro' end, o);
end $$;
revoke execute on function public.registrar_acesso(text, text, text, text, text, text) from public;
grant execute on function public.registrar_acesso(text, text, text, text, text, text) to anon, authenticated;

-- Tudo o que o painel mostra, já somado. Nunca devolve códigos de aparelho.
create function public.painel_acessos(p_dias int default 7, p_secao text default null, p_aparelho text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  tz constant text := 'America/Sao_Paulo';
  d int := greatest(1, least(coalesce(p_dias, 7), 365));
  hoje date := (now() at time zone tz)::date;
  ini timestamptz := ((hoje - (d - 1))::timestamp) at time zone tz;
  r jsonb;
begin
  if not public.tem_papel('admin') then raise exception 'Apenas super admins veem os acessos' using errcode = '42501'; end if;

  with base as materialized (
    select a.*, (a.criado_em at time zone tz) as local from public.acessos a where a.criado_em >= ini
  ),
  f as materialized (
    select * from base where (p_secao is null or secao = p_secao) and (p_aparelho is null or aparelho = p_aparelho)
  ),
  ant as (
    select count(*) n, count(distinct visitante) v, count(distinct sessao) s from public.acessos a
    where a.criado_em >= ini - make_interval(days => d) and a.criado_em < now() - make_interval(days => d)
      and (p_secao is null or a.secao = p_secao) and (p_aparelho is null or a.aparelho = p_aparelho)
  )
  select jsonb_build_object(
    'acessos', (select count(*) from f),
    'visitantes', (select count(distinct visitante) from f),
    'visitas', (select count(distinct sessao) from f),
    'paginas_com_visita', (select count(*) from f where sessao is not null),
    'antes', (select jsonb_build_object('acessos', n, 'visitantes', v, 'visitas', s) from ant),
    'primeiro', (select min(criado_em) from public.acessos),
    'agora', (select count(distinct sessao) from public.acessos where criado_em > now() - interval '5 minutes'),
    'por_dia', (
      select coalesce(jsonb_agg(jsonb_build_object('d', g.dia, 'n', coalesce(x.n, 0), 'v', coalesce(x.v, 0)) order by g.dia), '[]')
      from (select (hoje - i) as dia from generate_series(0, d - 1) i) g
      left join (select local::date dia, count(*) n, count(distinct visitante) v from f group by 1) x on x.dia = g.dia),
    'horas', (
      select coalesce(jsonb_agg(jsonb_build_object('s', s, 'h', h, 'n', n)), '[]')
      from (select extract(dow from local)::int s, extract(hour from local)::int h, count(*) n from f group by 1, 2) x),
    'secoes', (
      select coalesce(jsonb_agg(jsonb_build_object('id', secao, 'n', n, 'v', v) order by n desc), '[]')
      from (select secao, count(*) n, count(distinct visitante) v from base where p_aparelho is null or aparelho = p_aparelho group by 1) x),
    'aparelhos', (
      select coalesce(jsonb_agg(jsonb_build_object('id', aparelho, 'n', n, 'v', v) order by n desc), '[]')
      from (select aparelho, count(*) n, count(distinct visitante) v from base where p_secao is null or secao = p_secao group by 1) x),
    'origens', (
      select coalesce(jsonb_agg(jsonb_build_object('id', origem, 'n', n) order by n desc), '[]')
      from (select origem, count(*) n from f where origem is not null group by 1 order by 2 desc limit 30) x),
    'paginas', (
      select coalesce(jsonb_agg(jsonb_build_object('caminho', caminho, 'titulo', titulo, 'n', n, 'v', v) order by n desc, caminho), '[]')
      from (select caminho, (array_agg(titulo order by criado_em desc) filter (where titulo is not null))[1] titulo, count(*) n, count(distinct visitante) v
            from f group by 1 order by 3 desc, 1 limit 15) x)
  ) into r;
  return r;
end $$;
revoke execute on function public.painel_acessos(int, text, text) from public, anon;
grant execute on function public.painel_acessos(int, text, text) to authenticated;

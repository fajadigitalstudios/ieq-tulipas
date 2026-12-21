-- Ordem dos cursos mais vistos nos últimos 90 dias, para mostrar primeiro o que as pessoas mais procuram.
-- Usa a contagem anônima que já existe (acessos) e devolve só a posição: nenhum número, visita ou pessoa.
create index if not exists acessos_trilhas on public.acessos (criado_em) where secao = 'trilhas';

create or replace function public.cursos_mais_vistos()
returns table(slug text, posicao bigint, muito_visto boolean)
language sql stable security definer set search_path = '' as $$
  select c.slug, row_number() over (order by v.n desc, c.ordem, c.slug), v.n >= 5
  from (
    -- A mesma visita conta uma vez só, na página do curso ou em qualquer aula dele
    select split_part(a.caminho, '/', 5) as curso, count(distinct coalesce(a.sessao, a.id::text)) as n
    from public.acessos a
    where a.secao = 'trilhas' and a.caminho like '/estudar/trilhas/curso/%' and a.criado_em > now() - interval '90 days'
    group by 1
  ) v
  join public.cursos c on c.slug = v.curso and c.status = 'publicado';
$$;
revoke all on function public.cursos_mais_vistos() from public;
grant execute on function public.cursos_mais_vistos() to anon, authenticated;

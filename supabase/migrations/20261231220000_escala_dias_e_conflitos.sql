-- Dias em que a pessoa não pode servir. Não pede motivo. Só ela lê; a liderança recebe só as datas, pela função abaixo.
create table public.escala_ausencias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  de date not null,
  ate date not null,
  check (ate between de and de + 366),
  unique (user_id, de, ate)
);
alter table public.escala_ausencias enable row level security;
revoke all on public.escala_ausencias from anon, authenticated;
grant select, delete on public.escala_ausencias to authenticated;
grant insert (de, ate) on public.escala_ausencias to authenticated;
create policy "ausencias: a pessoa lê as suas" on public.escala_ausencias for select to authenticated using (user_id = (select auth.uid()));
create policy "ausencias: a pessoa marca as suas" on public.escala_ausencias for insert to authenticated with check (user_id = (select auth.uid()));
create policy "ausencias: a pessoa tira as suas" on public.escala_ausencias for delete to authenticated using (user_id = (select auth.uid()));

/* Para quem monta a escala: os dias em que as pessoas do grupo não podem (grupo vazio) ou já servem em outra escala. */
create function public.ocupacao_das_pessoas(p_grupo uuid) returns table (user_id uuid, de date, ate date, hora time, grupo text, escala_id uuid)
language sql stable security definer set search_path to '' as $$
  with gente as (select p.user_id from public.pessoas_da_escala(p_grupo) p), hoje as (select (now() at time zone 'America/Sao_Paulo')::date as dia)
  select a.user_id, a.de, a.ate, null::time, null::text, null::uuid
  from public.escala_ausencias a join gente using (user_id), hoje
  where a.ate >= hoje.dia
  union all
  select distinct i.user_id, e.data, e.data, e.hora, g.nome, e.id
  from public.escala_itens i join gente using (user_id) join public.escalas e on e.id = i.escala_id join public.grupos g on g.id = e.grupo_id, hoje
  where e.data >= hoje.dia
    and not exists (select 1 from public.escala_respostas r where r.escala_id = e.id and r.user_id = i.user_id and not r.vai);
$$;
revoke execute on function public.ocupacao_das_pessoas(uuid) from public, anon;
grant execute on function public.ocupacao_das_pessoas(uuid) to authenticated;

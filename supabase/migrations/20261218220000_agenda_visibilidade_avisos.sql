-- =====================================================================
-- Agenda: quem vê cada evento
--   publico  = igreja inteira (agenda do site)
--   grupos   = só integrantes dos grupos marcados (recebem aviso no site)
--   interno  = só equipe (secretaria, pastores, super admin) e líderes: controle das datas
-- =====================================================================
alter table public.eventos add column if not exists visibilidade text not null default 'publico'
  check (visibilidade in ('publico', 'grupos', 'interno'));
alter table public.eventos add column if not exists grupos_visiveis uuid[] not null default '{}';

/** Grupos que enxergam o evento "só grupos": os marcados, ou o grupo responsável. */
create or replace function public.pode_ver_evento_do_grupo(p_grupos uuid[], p_grupo uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.grupo_membros gm
    where gm.user_id = (select auth.uid()) and gm.status = 'ativo'
      and gm.grupo_id = any (case when cardinality(p_grupos) > 0 then p_grupos else array[p_grupo] end)
  );
$$;
revoke execute on function public.pode_ver_evento_do_grupo(uuid[], uuid) from public, anon;
grant execute on function public.pode_ver_evento_do_grupo(uuid[], uuid) to authenticated;

drop policy if exists "eventos: público" on public.eventos;
create policy "eventos: público" on public.eventos for select using (
  public.e_equipe() or public.e_lider()
  or (public.visivel(status, publicar_em) and (
        visibilidade = 'publico'
        or (visibilidade = 'grupos' and (select auth.uid()) is not null and public.pode_ver_evento_do_grupo(grupos_visiveis, grupo_id))
  ))
);

-- ---------------------------------------------------------- avisos
create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  evento_id uuid references public.eventos (id) on delete cascade,
  titulo text not null,
  texto text,
  link text,
  lido_em timestamptz,
  criado_em timestamptz not null default now(),
  unique (user_id, evento_id)
);
create index if not exists avisos_nao_lidos_idx on public.avisos (user_id) where lido_em is null;
alter table public.avisos enable row level security;
create policy "avisos: dono lê" on public.avisos for select to authenticated using (user_id = (select auth.uid()));
create policy "avisos: dono marca como lido" on public.avisos for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "avisos: dono apaga" on public.avisos for delete to authenticated using (user_id = (select auth.uid()));
grant select, update, delete on public.avisos to authenticated;

/** Quando um evento "só grupos" é publicado, cada integrante dos grupos recebe um aviso no site. */
create or replace function public.avisar_evento_grupos()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  alvo uuid[];
begin
  if new.visibilidade <> 'grupos' or not public.visivel(new.status, new.publicar_em) then
    return new;
  end if;
  alvo := case when cardinality(new.grupos_visiveis) > 0 then new.grupos_visiveis else array[new.grupo_id] end;
  insert into public.avisos (user_id, evento_id, titulo, texto, link)
  select distinct gm.user_id, new.id, new.titulo,
         'Reunião do seu grupo: ' || to_char(new.inicio at time zone coalesce(new.fuso, 'America/Sao_Paulo'), 'DD/MM "às" HH24:MI')
           || coalesce(' · ' || new.local, ''),
         '/agenda/' || new.slug
  from public.grupo_membros gm
  where gm.status = 'ativo' and gm.grupo_id = any (alvo)
  on conflict (user_id, evento_id) do nothing;
  return new;
end $$;
revoke execute on function public.avisar_evento_grupos() from public, anon, authenticated;

drop trigger if exists eventos_avisar_grupos on public.eventos;
create trigger eventos_avisar_grupos after insert or update of status, visibilidade, grupos_visiveis, publicar_em on public.eventos
  for each row execute function public.avisar_evento_grupos();

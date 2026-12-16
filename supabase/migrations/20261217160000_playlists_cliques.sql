-- Quantas vezes cada playlist foi aberta ou tocada: a mais clicada vai para o destaque.
alter table public.playlists add column if not exists cliques int not null default 0;

create or replace function public.contar_clique_playlist(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.playlists set cliques = cliques + 1
  where slug = p_slug and status = 'publicado';
$$;

revoke all on function public.contar_clique_playlist(text) from public;
grant execute on function public.contar_clique_playlist(text) to anon, authenticated;

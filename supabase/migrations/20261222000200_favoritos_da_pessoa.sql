-- Meus favoritos: as páginas que a pessoa guardou no perfil. Cada um só vê e mexe nos seus.
create table public.favoritos (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  caminho text not null check (caminho ~ '^/[a-zA-Z0-9/_-]{0,200}$'),
  titulo text not null check (char_length(titulo) between 1 and 120),
  criado_em timestamptz not null default now(),
  primary key (user_id, caminho)
);
alter table public.favoritos enable row level security;
revoke all on public.favoritos from anon, authenticated;
grant select, insert, delete on public.favoritos to authenticated;
create policy "favoritos: só os meus" on public.favoritos for select to authenticated using (user_id = (select auth.uid()));
create policy "favoritos: guardo os meus" on public.favoritos for insert to authenticated with check (user_id = (select auth.uid()));
create policy "favoritos: tiro os meus" on public.favoritos for delete to authenticated using (user_id = (select auth.uid()));

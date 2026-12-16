-- Músicas curtidas: cada pessoa monta a própria playlist. Só o dono vê e mexe.
create table if not exists public.musicas_curtidas (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  provedor  text not null check (provedor in ('youtube')),
  midia_id  text not null check (midia_id ~ '^[A-Za-z0-9_-]{6,20}$'),
  titulo    text not null check (char_length(titulo) <= 200),
  artista   text check (char_length(artista) <= 200),
  criado_em timestamptz not null default now(),
  unique (user_id, provedor, midia_id)
);
alter table public.musicas_curtidas enable row level security;
create policy "musicas curtidas: dono" on public.musicas_curtidas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create index if not exists musicas_curtidas_user_idx on public.musicas_curtidas (user_id, criado_em desc);

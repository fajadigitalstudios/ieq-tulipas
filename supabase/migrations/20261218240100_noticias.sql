-- =====================================================================
-- Blog / Notícias da igreja
--   Editor do blog escreve e manda para aprovação (status 'pendente').
--   Super admin (e editor geral) aprova, publica, destaca ou recusa.
-- =====================================================================
create table if not exists public.noticias (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  linha_fina text,
  corpo text not null default '',
  capa_url text,
  capa_credito text,
  categoria text not null default 'igreja',
  destaque boolean not null default false,
  status text not null default 'rascunho' check (status in ('rascunho', 'pendente', 'publicado', 'recusado')),
  motivo_recusa text,
  autor_id uuid references auth.users (id) on delete set null default auth.uid(),
  autor_nome text,
  aprovado_por uuid references auth.users (id) on delete set null,
  publicado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists noticias_publicadas_idx on public.noticias (publicado_em desc) where status = 'publicado';
alter table public.noticias enable row level security;

create policy "noticias: público lê publicadas" on public.noticias for select
  using ((status = 'publicado' and publicado_em <= now()) or public.tem_papel('editor') or (public.tem_papel('blog') and autor_id = (select auth.uid())));
create policy "noticias: admin e editor mexem" on public.noticias for all to authenticated
  using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "noticias: editor do blog cria" on public.noticias for insert to authenticated
  with check (public.tem_papel('blog') and autor_id = (select auth.uid()) and status in ('rascunho', 'pendente') and not destaque);
create policy "noticias: editor do blog muda as suas" on public.noticias for update to authenticated
  using (public.tem_papel('blog') and autor_id = (select auth.uid()) and status <> 'publicado')
  with check (public.tem_papel('blog') and autor_id = (select auth.uid()) and status in ('rascunho', 'pendente') and not destaque);
create policy "noticias: editor do blog apaga rascunho" on public.noticias for delete to authenticated
  using (public.tem_papel('blog') and autor_id = (select auth.uid()) and status <> 'publicado');
grant select on public.noticias to anon, authenticated;
grant insert, update, delete on public.noticias to authenticated;

create policy "publico: editor do blog envia capas" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'noticias' and public.tem_papel('blog'));

-- Galerias de fotos por culto/evento: poucas fotos escolhidas (leves) + link para o álbum completo.
create table public.galerias (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  descricao text,
  data date,
  evento_id uuid references public.eventos(id) on delete set null,
  capa_url text,
  album_url text,
  status status_publicacao not null default 'rascunho',
  demo boolean not null default false,
  criado_em timestamptz not null default now()
);

create table public.galeria_fotos (
  id uuid primary key default gen_random_uuid(),
  galeria_id uuid not null references public.galerias(id) on delete cascade,
  url text not null,
  largura int,
  altura int,
  legenda text,
  ordem int not null default 0,
  criado_em timestamptz not null default now()
);
create index galeria_fotos_galeria_idx on public.galeria_fotos (galeria_id, ordem);
create index galerias_evento_idx on public.galerias (evento_id);

alter table public.galerias enable row level security;
alter table public.galeria_fotos enable row level security;

create policy "galerias: público" on public.galerias for select using (public.visivel(status, null) or public.e_equipe());
create policy "galerias: editor" on public.galerias for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "galerias: secretaria" on public.galerias for all to authenticated using (public.tem_papel('secretaria')) with check (public.tem_papel('secretaria'));

create policy "galeria_fotos: público" on public.galeria_fotos for select using (
  public.e_equipe() or exists (select 1 from public.galerias g where g.id = galeria_id and public.visivel(g.status, null))
);
create policy "galeria_fotos: editor" on public.galeria_fotos for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create policy "galeria_fotos: secretaria" on public.galeria_fotos for all to authenticated using (public.tem_papel('secretaria')) with check (public.tem_papel('secretaria'));

create trigger galerias_auditoria after insert or delete or update on public.galerias for each row execute function public.auditar_conteudo();
create trigger galeria_fotos_auditoria after insert or delete or update on public.galeria_fotos for each row execute function public.auditar_conteudo();

-- A secretaria também monta álbuns: pode enviar e apagar fotos na pasta "galerias" do bucket público.
create policy "publico: secretaria envia fotos de álbuns" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'galerias' and public.tem_papel('secretaria'));
create policy "publico: secretaria apaga fotos de álbuns" on storage.objects for delete to authenticated
  using (bucket_id = 'publico' and (storage.foldername(name))[1] = 'galerias' and public.tem_papel('secretaria'));

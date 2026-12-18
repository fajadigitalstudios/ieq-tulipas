alter table public.galerias add column if not exists drive_pasta_url text;
comment on column public.galerias.drive_pasta_url is 'Link de uma pasta pública do Google Drive: as fotos dela aparecem no álbum.';

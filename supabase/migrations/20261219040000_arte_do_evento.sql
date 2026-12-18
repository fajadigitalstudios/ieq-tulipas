alter table public.eventos add column if not exists arte_url text;
comment on column public.eventos.arte_url is 'Arte de divulgação (a mesma do Instagram, 1080x1350). Aparece inteira na página do evento.';

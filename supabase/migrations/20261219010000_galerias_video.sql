-- Álbum pode ter um vídeo de apresentação (YouTube)
alter table public.galerias add column if not exists video_url text;

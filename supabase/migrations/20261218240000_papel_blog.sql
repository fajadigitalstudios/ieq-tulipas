-- Novo cargo: editor do blog (escreve notícias; o super admin aprova antes de publicar)
alter type public.papel add value if not exists 'blog';

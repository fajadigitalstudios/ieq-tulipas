-- Cor de marcação do versículo (marca-texto). Sem cor = só salvo/favorito.
alter table public.biblia_favoritos add column if not exists cor text
  check (cor in ('amarelo', 'verde', 'azul', 'rosa', 'laranja', 'roxo'));

-- Letra em texto pela página oficial do Vagalume (link; os termos deles não deixam copiar o conteúdo).
-- A coluna cifra_video fica guardada, sem uso no site.
alter table public.louvores add column letra_url text
  constraint louvores_letra_url check (letra_url ~ '^https://www\.vagalume\.com\.br/[a-z0-9-]+/[a-z0-9-]+\.html$');

update public.louvores l set letra_url = 'https://www.vagalume.com.br/' || v.pagina || '.html' from (values
('a-casa-e-sua','casa-worship/a-casa-e-sua'),
('bondade-de-deus','isaias-saad/bondade-de-deus'),
('deus-de-promessas','davi-sacer/deus-de-promessas'),
('faz-chover','fernandinho/faz-chover'),
('firme-nas-promessas','harpa-crista/firme-nas-promessas'),
('galileu','fernandinho/galileu'),
('grandes-coisas','fernandinho/grandes-coisas'),
('lugar-secreto','gabriela-rocha/lugar-seguro'),
('maranata','ministerio-avivah/maranata'),
('me-atraiu','gabriela-rocha/me-atraiu'),
('nada-alem-do-sangue','fernandinho/nada-alem-do-sangue'),
('ousado-amor','isaias-saad/ousado-amor'),
('pode-morar-aqui','theo-rubia/pode-morar-aqui-feat-alessandro-vilas-boas'),
('porque-ele-vive','harpa-crista/porque-ele-vive'),
('preciso-de-ti','diante-do-trono/preciso-de-ti'),
('raridade','anderson-freire/raridade'),
('ressuscita-me','aline-barros/ressuscita-me'),
('teu-santo-nome','gabriela-rocha/teu-santo-nome'),
('todavia-me-alegrarei','leandro-soares/todavia-me-alegrarei')) v(slug, pagina)
where l.slug = v.slug;

create or replace function public.ver_repertorio(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('titulo', r.titulo, 'data', r.data, 'louvores', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'titulo', l.titulo, 'artista', l.artista, 'youtube_id', l.youtube_id, 'letra_url', l.letra_url,
      'tem_cifra', coalesce(btrim(l.cifra), '') <> '', 'tom', coalesce(nullif(i.v ->> 'tom', ''), l.tom), 'obs', i.v ->> 'obs') order by i.n)
    from jsonb_array_elements(r.itens) with ordinality i(v, n) join public.louvores l on l.id::text = i.v ->> 'id' and l.status = 'publicado'), '[]'::jsonb))
  from public.repertorios r where r.codigo = p_codigo
$$;

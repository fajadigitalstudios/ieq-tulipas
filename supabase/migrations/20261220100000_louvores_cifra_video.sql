-- Letra e cifra dentro do site: vídeo do YouTube que mostra a letra com os acordes na tela.
alter table public.louvores add column cifra_video text check (cifra_video ~ '^[A-Za-z0-9_-]{11}$');

update public.louvores l set cifra_video = v.id from (values
('lugar-secreto','HhMJp2S-M7c'),('me-atraiu','CDL7kUVPEXI'),('teu-santo-nome','oIg6ECJpJXc'),('preciso-de-ti','wr7DL_x5-rs'),
('ressuscita-me','F7s1jsjf8bU'),('faz-chover','Wu6N7MJ6DK4'),('grandes-coisas','LcfeI7Ik33o'),('galileu','rxm23RHIhMY'),
('nada-alem-do-sangue','xhvdeSrvMwg'),('raridade','ZV3kfUM8opI'),('bondade-de-deus','8lulfU43Sy8'),('ousado-amor','-MIHSZA_lNU'),
('todavia-me-alegrarei','Uq5PTNZ2OPo'),('deus-de-promessas','jmds1uHzluY'),('maranata','AzzgNoxI8ys'),('a-casa-e-sua','aD_CFmEeqXg'),
('pode-morar-aqui','CfI0kVsPgIg'),('porque-ele-vive','GdxQHNAM-Mo'),('firme-nas-promessas','g1aNl7R_gRs')) v(slug, id)
where l.slug = v.slug;

create or replace function public.ver_repertorio(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('titulo', r.titulo, 'data', r.data, 'louvores', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'titulo', l.titulo, 'artista', l.artista, 'youtube_id', l.youtube_id, 'cifra_video', l.cifra_video,
      'tem_cifra', coalesce(btrim(l.cifra), '') <> '', 'tom', coalesce(nullif(i.v ->> 'tom', ''), l.tom), 'obs', i.v ->> 'obs') order by i.n)
    from jsonb_array_elements(r.itens) with ordinality i(v, n) join public.louvores l on l.id::text = i.v ->> 'id' and l.status = 'publicado'), '[]'::jsonb))
  from public.repertorios r where r.codigo = p_codigo
$$;

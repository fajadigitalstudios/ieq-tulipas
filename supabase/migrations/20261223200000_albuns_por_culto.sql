-- Um álbum para cada pasta de "site" no Google Drive da igreja. Vazio, o álbum não aparece na galeria.
insert into public.galerias (slug, titulo, drive_pasta_url, grupo_id, status)
select v.slug, v.titulo, 'https://drive.google.com/drive/folders/' || v.pasta, (select id from public.grupos g where g.slug = v.grupo), 'publicado'
from (values
  ('cultos-especiais', 'Cultos Especiais', '19NHq2VRkzTkeIKbJFd_8n5vEPeysnltr', null),
  ('cultos-de-domingo', 'Cultos de Domingo', '1Wwqtj73o_dpgGYRSOlov7Zp4jdhkAq25', null),
  ('cultos-de-sexta', 'Cultos de Sexta', '1BXcab5oVX8CiJbL1kMgnghA4Tid0jQvU', null),
  ('santa-ceia', 'Santa Ceia', '1vzdLJDO_5-vSIplvKNnUfOGFAMcQ4Hzg', null),
  ('batismos', 'Batismos', '1hFUpDthSXy6FWePjbwvkSf8p_nkvMPZB', null),
  ('seminarios', 'Seminários', '15r43OD77W6rE6cZrrDxoM54K5VLt3ZCt', null),
  ('regionais', 'Regionais', '1OjOC75PCsIUJHfgquu-uDP0fxF6wWrIe', null),
  ('missoes', 'Missões', '1aY7tkaDwryL1t-s56Ot74xPRhplZyA4f', null),
  ('culto-de-criancas', 'Culto de Crianças', '1r5kFpWcYss9Kv2eQjkYqrLxlcmfPv7cT', 'gm-criancas'),
  ('culto-de-juniores', 'Culto de Juniores', '1IAj8XmczMrEwZJifOaCi0VPsOPOyPqVs', 'gm-juniores'),
  ('culto-de-adolescentes', 'Culto de Adolescentes', '1ghhNGfJZ-CChl2ZpA0BgeGIOoOM-aC5D', 'gm-adolescentes'),
  ('culto-de-jovens', 'Culto de Jovens (FLAME)', '1e7EPM7COxKzc_2MJH_hXGNx_YWRVRAiQ', 'gm-jovens'),
  ('culto-de-homens', 'Culto de Homens', '123CHhdl6d0nUY48jQrDxUUnRWFVfS7ry', 'gm-homens'),
  ('culto-de-mulheres', 'Culto de Mulheres', '1_uyKDUtbPYRcXjj5soB70Pw-woCGTLyq', 'mulheres-gmm'),
  ('culto-de-casais', 'Culto de Casais', '1tZ7V4B0DSRhkF_9KQm9c6l3ZtCRCZRP1', 'casais')
) v(slug, titulo, pasta, grupo)
where not exists (select 1 from public.galerias g where g.slug = v.slug);

update public.paginas set corpo = replace(corpo, '- **Google:** entrada na conta e tradução do site.', '- **Google:** entrada na conta, tradução do site e fotos da galeria.') where slug = 'privacidade';

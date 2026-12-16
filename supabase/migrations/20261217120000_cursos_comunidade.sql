-- Organização da Faculdade: os cursos livres passam para "Cursos para a
-- Comunidade" (separados por área na página) e o Canva vai para a escola de Mídia.
-- A trilha "Cursos livres" fica em rascunho (não é apagada).

update public.cursos c set trilha_id = (select id from public.trilhas where slug = 'comunidade')
where c.trilha_id = (select id from public.trilhas where slug = 'cursos-livres')
  and c.slug <> 'canva-do-zero';

update public.cursos set trilha_id = (select id from public.trilhas where slug = 'escola-midia')
where slug = 'canva-do-zero';

update public.trilhas set status = 'rascunho' where slug = 'cursos-livres';

update public.trilhas set descricao = 'Cursos grátis e abertos a todos, com certificado: saúde, línguas, capacitação profissional, cidadania, finanças e tecnologia.'
where slug = 'comunidade';

update public.trilhas set descricao = 'Cursos e formação de Mídia: design, redes sociais, fotografia e vídeo.'
where slug = 'escola-midia';

-- Ordem dentro de Comunidade
update public.cursos set ordem = v.ordem
from (values ('primeiros-socorros-samu', 1), ('ingles-para-iniciantes', 2), ('frances-para-iniciantes', 3), ('financas-pessoais', 4), ('celular-sem-complicacao', 5)) as v(slug, ordem)
where cursos.slug = v.slug;

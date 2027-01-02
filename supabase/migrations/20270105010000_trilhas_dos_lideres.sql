-- Publicar o site ANTES: a versão antiga usava o nome do grupo no lugar do nome da trilha.

-- O líder do CHOMNEQ cuida das trilhas de Empreendedorismo e de Cidadania
update public.trilhas set grupo_id = (select id from public.grupos where slug = 'chomneq')
where slug in ('emp-comecar', 'emp-dinheiro', 'emp-vendas', 'emp-formalizar', 'emp-proposito', 'comunidade') and grupo_id is null;

-- O grupo da Escola Bíblica cuida das trilhas de Bíblia e teologia. Fica fora do site por enquanto.
update public.trilhas set grupo_id = (select id from public.grupos where slug = 'ensino-biblico')
where slug = 'temas-biblicos' and grupo_id is null;
update public.grupos set nome = 'Escola Bíblica', status = 'rascunho' where slug = 'ensino-biblico';
update public.trilhas set titulo = 'Escola Bíblica' where slug = 'escola-ensino-biblico' and titulo = 'Ensino Bíblico';

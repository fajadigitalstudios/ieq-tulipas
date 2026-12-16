-- FLAME passa a ser o nome do Grupo Missionário de Jovens.
-- O grupo antigo "flame" fica escondido (não apagado); o site redireciona para gm-jovens.
update public.grupos set
  nome = 'Grupo Missionário de Jovens — FLAME',
  proposito = 'FLAME: a juventude da IEQ Tulipas, apaixonada por Jesus, servindo a igreja e a cidade.',
  historia = 'O FLAME é a juventude da IEQ Tulipas reunida para adorar, aprender e levar o evangelho por onde passa.'
where slug = 'gm-jovens';
update public.trilhas set titulo = 'Grupo Missionário de Jovens — FLAME' where slug = 'escola-gm-jovens';

update public.grupos set status = 'rascunho' where slug = 'flame';
update public.trilhas set status = 'rascunho' where slug = 'escola-flame';

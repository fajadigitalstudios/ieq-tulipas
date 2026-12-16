-- Cadastro dos grupos e ministérios da IEQ Tulipas (textos iniciais, editáveis no painel).
insert into public.grupos (slug, nome, tipo, proposito, historia, publico, cor, icone, ordem, status, demo) values
 ('igreja', 'IEQ Tulipas — a igreja toda', 'igreja', 'A igreja como um todo: agenda geral, avisos e materiais para todos.',
  'Aqui fica o que é de todos: os cultos, os avisos gerais, os materiais da igreja e os momentos em que caminhamos juntos como uma só família.', '{todos}', 'vermelho', 'igreja', 0, 'publicado', false),
 ('bem-vindos', 'Bem-vindos', 'ministerio', 'Para quem está chegando: você é muito bem-vindo!',
  'Se é a sua primeira vez, fique à vontade. Este espaço é para ajudar você a conhecer a igreja, fazer amigos e encontrar o seu lugar.', '{todos}', 'amarelo', 'ola', 1, 'publicado', false),
 ('gm-criancas', 'Grupo Missionário de Crianças', 'grupo_missionario', 'Crianças aprendendo a amar Jesus e a compartilhar esse amor.',
  'Um lugar de alegria, cuidado e ensino bíblico para os pequenos, com atividades feitas para a idade deles.', '{criancas}', 'amarelo', 'estrela', 10, 'publicado', false),
 ('gm-juniores', 'Grupo Missionário de Juniores', 'grupo_missionario', 'Juniores crescendo na fé, na amizade e no serviço.',
  'Encontros, brincadeiras e ensino da Palavra para a turma dos juniores.', '{juniores}', 'azul', 'sorriso', 11, 'publicado', false),
 ('gm-adolescentes', 'Grupo Missionário de Adolescentes', 'grupo_missionario', 'Adolescentes firmes em Cristo, prontos para fazer a diferença.',
  'Um espaço para os adolescentes viverem a fé de verdade, com amigos, louvor e Palavra.', '{adolescentes}', 'roxo', 'brilho', 12, 'publicado', false),
 ('gm-jovens', 'Grupo Missionário de Jovens', 'grupo_missionario', 'Jovens apaixonados por Jesus, servindo a igreja e a cidade.',
  'A juventude reunida para adorar, aprender e levar o evangelho por onde passa.', '{jovens}', 'vermelho', 'chama', 13, 'publicado', false),
 ('gm-homens', 'Grupo Missionário de Homens', 'grupo_missionario', 'Homens firmes na fé, presentes na família e na igreja.',
  'Comunhão, oração e Palavra para homens que querem viver o propósito de Deus em casa, no trabalho e na igreja.', '{homens}', 'azul', 'pessoas', 14, 'publicado', false),
 ('louvor', 'Louvor', 'ministerio', 'Conduzindo a igreja na adoração com excelência e coração.',
  'Músicos e cantores que servem a Deus e à igreja, preparando cada culto com dedicação.', '{todos}', 'amarelo', 'musica', 20, 'publicado', false),
 ('midia', 'Mídia', 'ministerio', 'Fotos, vídeos, transmissões e redes da igreja.',
  'A equipe que registra e espalha o que Deus está fazendo: fotografia, vídeo, transmissão e redes sociais.', '{todos}', 'azul', 'camera', 21, 'publicado', false),
 ('sonoplastia', 'Sonoplastia', 'ministerio', 'Som bem feito para que a mensagem chegue clara a todos.',
  'Cuida da mesa de som, dos microfones e de tudo o que faz o culto ser ouvido com qualidade.', '{todos}', 'roxo', 'som', 22, 'publicado', false),
 ('diaconato', 'Diaconato', 'ministerio', 'Servindo a igreja com amor, ordem e cuidado.',
  'Diáconos e diaconisas que servem nos cultos, na Ceia e no cuidado com as pessoas.', '{todos}', 'vermelho', 'maos', 23, 'publicado', false),
 ('recepcao', 'Recepção', 'ministerio', 'O primeiro sorriso de quem chega à igreja.',
  'Recebe cada pessoa com carinho, ajuda a encontrar um lugar e faz todos se sentirem em casa.', '{todos}', 'amarelo', 'ola', 24, 'publicado', false),
 ('cantina', 'Cantina', 'ministerio', 'Comunhão em volta da mesa.',
  'Prepara com carinho os lanches e as refeições dos cultos e eventos da igreja.', '{todos}', 'roxo', 'coracao', 25, 'publicado', false),
 ('celulas', 'Células', 'ministerio', 'A igreja nas casas: comunhão, Palavra e cuidado durante a semana.',
  'Pequenos grupos que se reúnem nas casas para orar, estudar a Bíblia e cuidar uns dos outros.', '{todos}', 'azul', 'casa', 26, 'publicado', false),
 ('batismo', 'Batismo', 'ministerio', 'Preparando quem decidiu seguir Jesus para o batismo nas águas.',
  'Orientação e acompanhamento para quem quer se batizar: o que significa, como se preparar e as próximas datas.', '{todos}', 'azul', 'ondas', 27, 'publicado', false),
 ('ensino-biblico', 'Ensino Bíblico', 'ministerio', 'Conhecer a Palavra para viver a Palavra.',
  'Estudos e classes bíblicas para todas as idades, do primeiro passo ao aprofundamento.', '{todos}', 'vermelho', 'biblia', 28, 'publicado', false),
 ('uniora', 'UNIORA — União de Oração', 'ministerio', 'Intercessores sustentando a igreja e os pastores em oração.',
  'A UNIORA (União de Oração Quadrangular) reúne quem tem chamado para a intercessão: oração pela igreja, pelos pastores, pelas famílias e pela cidade.', '{todos}', 'amarelo', 'pomba', 29, 'publicado', false),
 ('chomneq', 'CHOMNEQ — Homens e Mulheres de Negócios', 'ministerio', 'Empresários e empreendedores unidos pela fé e pelo propósito.',
  'A CHOMNEQ (Coordenadoria de Homens e Mulheres de Negócios Quadrangular) reúne empresários e empreendedores para comunhão, formação e para servir o Reino com o seu trabalho.', '{homens,mulheres}', 'roxo', 'trofeu', 30, 'publicado', false)
on conflict (slug) do nothing;

-- Grupos que já existiam: nome e jeito novos (os textos continuam editáveis).
update public.grupos set nome = 'Grupo Missionário de Mulheres', tipo = 'grupo_missionario', cor = 'vermelho', icone = 'tulipa', ordem = 15, demo = false,
  proposito = 'Mulheres cheias de fé, cuidando umas das outras e servindo com alegria.',
  historia = 'Encontros de oração, Palavra e amizade para mulheres de todas as idades.' where slug = 'mulheres-gmm';
update public.grupos set nome = 'Grupo Missionário de Casais', tipo = 'grupo_missionario', cor = 'roxo', icone = 'aliancas', ordem = 16, demo = false,
  proposito = 'Casamentos fortes, edificados na Rocha.',
  historia = 'Encontros e cuidado para casais que querem construir uma família firme em Deus.' where slug = 'casais';
update public.grupos set nome = 'Missões', tipo = 'ministerio', cor = 'azul', icone = 'globo', ordem = 31, demo = false,
  proposito = 'Levando o evangelho ao bairro, à cidade e às nações.',
  historia = 'Ora, contribui e envia: o grupo de missões mobiliza a igreja para alcançar quem ainda não conhece Jesus.' where slug = 'missoes';
update public.grupos set cor = 'vermelho', icone = 'chama', ordem = 40 where slug = 'flame';
update public.grupos set cor = 'roxo', icone = 'danca', ordem = 41 where slug = 'danca';
update public.grupos set cor = 'amarelo', icone = 'danca', ordem = 42 where slug = 'danca-infantil';

-- Escola da Faculdade para os grupos que já existiam.
insert into public.trilhas (slug, titulo, categoria, descricao, grupo_id, ordem, status, demo)
select 'escola-' || g.slug, g.nome, 'grupos', 'Cursos e formação de ' || g.nome || '.', g.id, 100 + g.ordem, 'publicado', g.demo
from public.grupos g
where not exists (select 1 from public.trilhas t where t.grupo_id = g.id and t.categoria = 'grupos');
update public.trilhas t set status = 'publicado', titulo = g.nome, ordem = 100 + g.ordem
from public.grupos g where t.grupo_id = g.id and t.categoria = 'grupos';

-- =====================================================================
-- Dados de demonstração — TODOS marcados com demo = true.
-- Nada aqui é oficial: a igreja valida nomes, textos, horários e contatos
-- antes de publicar. Para rodar de novo: apague as linhas demo e reexecute.
-- =====================================================================

-- Configurações gerais (identidade e contatos)
insert into public.configuracoes (chave, valor, publico, demo) values
('igreja', '{
  "nome": "IEQ Tulipas",
  "nome_completo": "Igreja do Evangelho Quadrangular Tulipas",
  "cidade": "Jundiaí - SP",
  "endereco": null,
  "mapa_url": null,
  "whatsapp": null,
  "whatsapp_mensagem": "Olá! Vi o site da IEQ Tulipas e quero planejar minha visita.",
  "email": null,
  "instagram": "https://www.instagram.com/ieqtulipas/",
  "youtube": null,
  "spotify": null,
  "grupo_boas_vindas_url": null
}', true, true),
('horarios', '[
  {"dia": 3, "hora": "19:30", "nome": "Culto de quarta"},
  {"dia": 5, "hora": "19:30", "nome": "Culto de sexta"},
  {"dia": 0, "hora": "08:30", "nome": "Culto de domingo (manhã)"},
  {"dia": 0, "hora": "19:00", "nome": "Culto de domingo (noite)"}
]', true, true),
('identidade', '{
  "cor_primaria": "#0a0a0a",
  "cor_fundo": "#ffffff",
  "acentos": {"vermelho": "#d62828", "amarelo": "#f2b705", "azul": "#1d4ed8", "roxo": "#6d28d9"},
  "fonte_titulo": "Bebas Neue",
  "fonte_texto": "Inter",
  "logo": "/marca/logo-completo.webp",
  "simbolo": "/marca/simbolo.webp"
}', true, true),
('pix', '{"ativo": false, "recebedor": null, "chave": null, "cidade": null, "copia_e_cola": null}', true, true),
('kids', '{"pin_hash": null, "pergunta_adulto": "Quanto é 7 + 5?", "resposta_adulto": "12"}', false, true)
on conflict (chave) do nothing;

-- Páginas editáveis
insert into public.paginas (slug, titulo, resumo, corpo, status, demo) values
('sou-novo', 'Sou novo aqui', 'Que bom ter você com a gente.',
'## O que esperar
Nosso culto dura cerca de 1h30. Tem louvor, uma mensagem da Bíblia e oração. Venha como você está.

## Crianças
Durante o culto as crianças podem ficar na Área Kids com a equipe.

## Chegando
Alguém da equipe de acolhimento vai te receber na entrada.', 'publicado', true),
('hoje', 'Hoje na IEQ Tulipas', 'Programação do dia, Área Kids e acolhimento.',
'## Programação de hoje
Confira o horário do culto e as atividades.

## Área Kids
Leve sua criança à sala kids antes do início.

## Acolhimento
É sua primeira vez? Procure a equipe de boas-vindas.', 'publicado', true),
('contato', 'Contato', 'Fale com a IEQ Tulipas.', null, 'publicado', true),
('doutrina', 'Doutrina e o que cremos', 'Os fundamentos da nossa fé.',
'A Igreja do Evangelho Quadrangular anuncia Jesus Cristo em quatro aspectos, representados no nosso símbolo:

- **Jesus salva** (a cruz)
- **Jesus batiza com o Espírito Santo** (a pomba)
- **Jesus cura** (o cálice)
- **Jesus em breve voltará** (a coroa)

*Texto de demonstração: aguardando o conteúdo aprovado pela igreja, com as referências bíblicas.*', 'publicado', true)
on conflict (slug) do nothing;

-- Pastores (dados públicos do Instagram; bios aguardam aprovação)
insert into public.pastores (nome, funcao, bio, instagram, ordem, status, demo) values
('Pr. Markinhos Luxo', 'Pastor da IEQ Tulipas',
 'Teólogo, músico, cantor e pianista. Coach formado pela Febracis e com formação em perfil comportamental.',
 'https://www.instagram.com/pr.markinhosluxo/', 1, 'publicado', true),
('Pra. Milena Martins', 'Pastora da IEQ Tulipas',
 'Pastora e publicitária.',
 'https://www.instagram.com/milenadearaujomartins/', 2, 'publicado', true);

-- História em 5 níveis
insert into public.historia_niveis (nivel, ordem, titulo, subtitulo, introducao, status, demo) values
('local', 1, 'IEQ Tulipas', 'Nossa igreja de bairro', 'A história da IEQ Tulipas em Jundiaí. Texto aguardando a igreja.', 'publicado', true),
('regional', 2, 'Nossa região', 'A região à qual a IEQ Tulipas pertence', 'Texto aguardando a igreja.', 'publicado', true),
('estadual', 3, 'Quadrangular em São Paulo', 'A Igreja do Evangelho Quadrangular no estado', 'Texto aguardando a igreja.', 'publicado', true),
('nacional', 4, 'Quadrangular no Brasil', 'A Igreja do Evangelho Quadrangular no Brasil', 'Texto aguardando a igreja.', 'publicado', true),
('mundial', 5, 'Quadrangular no mundo', 'A história e a atuação internacional da denominação', 'Texto aguardando a igreja.', 'publicado', true);

insert into public.historia_marcos (nivel, ano, titulo, texto, fonte, ordem) values
('mundial', 1923, 'Fundação nos Estados Unidos', 'A denominação nasce em Los Angeles, a partir do ministério de Aimee Semple McPherson. (A confirmar com a igreja.)', 'A confirmar', 1),
('nacional', 1951, 'Chegada ao Brasil', 'Início da obra Quadrangular no Brasil. (A confirmar com a igreja.)', 'A confirmar', 1);

-- Grupos e ministérios (a partir dos destaques do Instagram)
insert into public.grupos (slug, nome, tipo, proposito, publico, interesses, status, demo, ordem) values
('mulheres-gmm', 'Mulheres (GMM)', 'ministerio', 'Grupo de mulheres da igreja.', '{mulheres}', '{comunhao,oracao}', 'publicado', true, 1),
('casais', 'Casais', 'ministerio', 'Encontros e cuidado com os casais.', '{casais}', '{familia,comunhao}', 'publicado', true, 2),
('flame', 'FLAME — Jovens e Adolescentes', 'ministerio', 'Juventude da IEQ Tulipas.', '{jovens,adolescentes}', '{comunhao,louvor}', 'publicado', true, 3),
('danca', 'Dança', 'ministerio', 'Ministério de dança.', '{todos}', '{artes,louvor}', 'publicado', true, 4),
('danca-infantil', 'Dança Infantil', 'ministerio', 'Ministério de dança para crianças.', '{criancas}', '{artes}', 'publicado', true, 5),
('missoes', 'Missões', 'grupo_missionario', 'Grupo missionário da igreja.', '{todos}', '{missoes,acao_social}', 'publicado', true, 6);

-- Agenda: cultos das próximas 3 semanas + uma oficina com vagas
insert into public.eventos (slug, titulo, tipo, inicio, fim, local, status, demo)
select
  'culto-' || to_char(d, 'YYYY-MM-DD') || '-' || replace(h.hora, ':', ''),
  h.nome, 'culto',
  (d + h.hora::time) at time zone 'America/Sao_Paulo',
  (d + h.hora::time + interval '90 minutes') at time zone 'America/Sao_Paulo',
  'IEQ Tulipas', 'publicado', true
from (select generate_series(current_date, current_date + 20, interval '1 day')::date as d) dias
join (values (3, '19:30', 'Culto de quarta'), (5, '19:30', 'Culto de sexta'),
             (0, '08:30', 'Culto de domingo (manhã)'), (0, '19:00', 'Culto de domingo (noite)')) as h(dia, hora, nome)
  on extract(dow from d) = h.dia;

insert into public.eventos (slug, titulo, descricao, tipo, inicio, fim, local, vagas, inscricao_aberta, status, demo) values
('oficina-celular-sem-complicacao', 'Oficina: Celular sem complicação',
 'Aprenda o básico do celular: WhatsApp, fotos, golpes comuns e segurança. Exemplo de oficina com vagas.',
 'oficina', ((current_date + 12) + time '09:00') at time zone 'America/Sao_Paulo', ((current_date + 12) + time '11:00') at time zone 'America/Sao_Paulo',
 'IEQ Tulipas', 20, true, 'publicado', true);

-- Pregações (sem vídeo até a igreja indicar o canal)
insert into public.series (slug, titulo, descricao, status, demo) values
('jesus-salva', 'Jesus Salva', 'Série do Mês Quadrangular.', 'publicado', true);

insert into public.pregacoes (slug, titulo, serie_id, pregador, data, temas, resumo, passagem_principal, pontos, status, demo)
values
('crescer-e-se-despir-de-versoes-antigas', 'Crescer é se despir de versões antigas', null, 'Pr. Markinhos Luxo', current_date - 3,
  '{crescimento,transformacao}', 'Mensagem de exemplo.', '2 Coríntios 5:17',
  '{"Deus faz novas todas as coisas","Crescer exige deixar o que não cabe no futuro","O processo é com Ele"}', 'publicado', true),
('jesus-salva', 'Jesus Salva', (select id from public.series where slug = 'jesus-salva'), 'Pr. Markinhos Luxo', current_date - 10,
  '{salvacao}', 'Mensagem de exemplo da série Jesus Salva.', 'João 3:16',
  '{"O amor de Deus","A obra da cruz","A resposta da fé"}', 'publicado', true);

insert into public.pregacao_referencias (pregacao_id, referencia, minuto_seg, frase, ordem)
select id, '2 Coríntios 5:17', 300, 'Se alguém está em Cristo, é nova criação.', 1 from public.pregacoes where slug = 'crescer-e-se-despir-de-versoes-antigas';
insert into public.pregacao_perguntas (pregacao_id, pergunta, tipo, ordem)
select id, 'Que "versão antiga" Deus está te convidando a deixar?', 'reflexao', 1 from public.pregacoes where slug = 'crescer-e-se-despir-de-versoes-antigas'
union all
select id, 'Como o grupo pode apoiar quem está passando por mudança?', 'grupo', 2 from public.pregacoes where slug = 'crescer-e-se-despir-de-versoes-antigas';

insert into public.playlists (slug, titulo, descricao, tema, status, demo) values
('adoracao', 'Adoração', 'Louvores escolhidos pela igreja.', 'adoracao', 'publicado', true),
('celebracao', 'Celebração', 'Para começar o dia com alegria.', 'celebracao', 'publicado', true);

-- Faculdade: 4 entradas do catálogo
insert into public.trilhas (slug, titulo, categoria, descricao, ordem, status, demo) values
('novos-membros', 'Novos membros', 'novos_membros', 'Boas-vindas, identidade da igreja, fundamentos da fé e primeiros passos.', 1, 'publicado', true),
('grupos-e-ministerios', 'Grupos e ministérios', 'grupos', 'Trilhas de integração por grupo.', 2, 'publicado', true),
('temas-biblicos', 'Temas bíblicos', 'temas_biblicos', 'Estudos por tema e por livro, com níveis de aprofundamento.', 3, 'publicado', true),
('comunidade', 'Cursos para a Comunidade', 'comunidade', 'Formação prática aberta a todos.', 4, 'publicado', true);

insert into public.cursos (slug, trilha_id, titulo, subtitulo, descricao, formato, carga_horaria_min, instrutor_nome, destaque_home, status, demo, ordem)
select v.slug, t.id, v.titulo, v.subtitulo, v.descricao, v.formato, v.carga, v.instrutor, v.destaque, 'publicado'::public.status_publicacao, true, v.ordem
from (values
  ('primeiros-passos', 'novos-membros', 'Primeiros passos', 'Bem-vindo à família', 'Curso de exemplo para novos membros.', 'sob_demanda', 120, 'Equipe IEQ Tulipas', false, 1),
  ('a-vida-de-davi', 'temas-biblicos', 'A vida de Davi', 'Do pastoreio ao trono', 'Curso de exemplo sobre a vida de Davi.', 'sob_demanda', 180, 'Equipe IEQ Tulipas', false, 1),
  ('como-estudar-a-biblia', 'temas-biblicos', 'Como estudar a Bíblia', 'Ferramentas para ler com profundidade', 'Curso de exemplo.', 'sob_demanda', 150, 'Equipe IEQ Tulipas', false, 2),
  ('celular-sem-complicacao', 'comunidade', 'Celular sem complicação', 'Inclusão digital', 'Curso de exemplo aberto à comunidade.', 'hibrido', 240, 'A definir', true, 1)
) as v(slug, trilha, titulo, subtitulo, descricao, formato, carga, instrutor, destaque, ordem)
join public.trilhas t on t.slug = v.trilha;

update public.cursos set categoria_comunidade = 'inclusao_digital' where slug = 'celular-sem-complicacao';

insert into public.modulos (curso_id, titulo, ordem)
select c.id, m.titulo, m.ordem from public.cursos c
cross join (values ('Começando', 1), ('Aprofundando', 2)) as m(titulo, ordem);

insert into public.aulas (modulo_id, curso_id, slug, titulo, texto, duracao_seg, aberta, ordem)
select m.id, m.curso_id, 'aula-' || m.ordem || '-' || a.n, 'Aula ' || a.n || ' — ' || m.titulo,
       'Conteúdo de exemplo da aula.', 600, (m.ordem = 1 and a.n = 1), a.n
from public.modulos m cross join generate_series(1, 2) as a(n);

insert into public.turmas (curso_id, nome, formato, local, inicio, fim, vagas, status, demo)
select id, 'Turma de exemplo', 'presencial', 'IEQ Tulipas',
  ((current_date + 14) + time '09:00') at time zone 'America/Sao_Paulo', ((current_date + 14) + time '11:00') at time zone 'America/Sao_Paulo',
  15, 'publicado', true
from public.cursos where slug = 'celular-sem-complicacao';

-- Bíblia: versões candidatas (todas aguardando licença)
insert into public.biblia_versoes (sigla, nome, ordem) values
('NVI', 'Nova Versão Internacional', 1), ('NVT', 'Nova Versão Transformadora', 2),
('NAA', 'Nova Almeida Atualizada', 3), ('ARA', 'Almeida Revista e Atualizada', 4),
('ARC', 'Almeida Revista e Corrigida', 5), ('NTLH', 'Nova Tradução na Linguagem de Hoje', 6),
('ACF', 'Almeida Corrigida Fiel', 7)
on conflict (sigla) do nothing;

-- Planos de leitura
insert into public.planos_leitura (slug, titulo, descricao, tema, livro, dias, status, demo, ordem) values
('comece-por-marcos', 'Comece pelo Evangelho de Marcos', 'Conheça Jesus em 16 dias.', 'jesus', 'Marcos', 16, 'publicado', true, 1),
('salmos-em-30-dias', 'Salmos em 30 dias', 'Orações e louvores para cada dia.', 'oracao', 'Salmos', 30, 'publicado', true, 2),
('a-historia-de-davi', 'A história de Davi', 'Uma caminhada por 1 e 2 Samuel.', 'personagens', '1 Samuel', 21, 'publicado', true, 3);

insert into public.plano_dias (plano_id, dia, leituras)
select id, d, array['Marcos ' || d] from public.planos_leitura, generate_series(1, 16) d where slug = 'comece-por-marcos';
insert into public.plano_dias (plano_id, dia, leituras)
select id, d, array['Salmos ' || (d * 5 - 4) || '-' || (d * 5)] from public.planos_leitura, generate_series(1, 30) d where slug = 'salmos-em-30-dias';

-- Quiz da semana (vinculado à pregação de exemplo)
insert into public.quizzes (titulo, descricao, pregacao_id, semana, status, demo)
select 'Quiz da semana', 'Teste o que você lembra da mensagem.', id, current_date, 'publicado', true
from public.pregacoes where slug = 'crescer-e-se-despir-de-versoes-antigas';

insert into public.quiz_perguntas (quiz_id, enunciado, opcoes, correta, explicacao, referencia, ordem)
select q.id, v.enunciado, v.opcoes::jsonb, v.correta, v.explicacao, v.referencia, v.ordem
from public.quizzes q cross join (values
  ('Segundo 2 Coríntios 5:17, quem está em Cristo é…', '["Uma pessoa melhor","Nova criação","Alguém sem problemas","Um religioso"]', 1, 'Paulo diz que quem está em Cristo é nova criação: as coisas antigas passaram.', '2 Coríntios 5:17', 1),
  ('Quantos aspectos de Jesus o símbolo Quadrangular representa?', '["Dois","Três","Quatro","Sete"]', 2, 'Jesus salva, batiza com o Espírito Santo, cura e em breve voltará.', null, 2)
) as v(enunciado, opcoes, correta, explicacao, referencia, ordem)
where q.titulo = 'Quiz da semana';

-- Área Kids
insert into public.kids_conteudos (tipo, titulo, descricao, ordem, status, demo) values
('historia', 'Davi e Golias', 'História de exemplo.', 1, 'publicado', true),
('musica', 'Música de exemplo', 'Aguardando músicas aprovadas pela igreja.', 2, 'publicado', true),
('jogo', 'Memória Bíblica', 'Jogo da memória com personagens da Bíblia.', 3, 'publicado', true);

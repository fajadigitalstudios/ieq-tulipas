-- Pedido da igreja em 22/12/2026: tirar a faixa "Conteúdo de demonstração".
-- Continuam marcados: Pix (desligado), cursos em rascunho e a "Música de exemplo" do Kids.
update public.configuracoes set demo = false where demo and chave <> 'pix';
update public.paginas set demo = false where demo;
update public.pastores set demo = false where demo;
update public.historia_niveis set demo = false where demo;
update public.grupos set demo = false where demo;
update public.eventos set demo = false where demo;
update public.playlists set demo = false where demo;
update public.planos_leitura set demo = false where demo;
update public.devocionais set demo = false where demo;
update public.quizzes set demo = false where demo and titulo = 'Quiz da semana';
update public.kids_conteudos set demo = false where demo and titulo <> 'Música de exemplo';

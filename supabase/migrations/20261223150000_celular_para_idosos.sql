-- Curso novo de celular para pessoas idosas, com foco em não cair em golpe. O antigo fica guardado como rascunho, com outro endereço.
do $mig$
declare
  aulas_txt text := $txt$LCy_f-vKytU|600|Letra maior para enxergar melhor
nSk14j617BQ|189|Como saber se o celular está na internet
wtg2gg-samA|239|WhatsApp: contatos e conversas
9f5stV35Mxk|154|Como fazer uma chamada de vídeo
B-U8M0mbYhc|150|Contatos de emergência
YEZbJ9s_huM|246|Pix com segurança
m-OBxoW4Anw|525|Golpe do falso parente: os 3 sinais
WMXtd7zV4os|664|Golpes no WhatsApp
2Y91moG8W7Y|647|Golpe do código: como roubam o WhatsApp
k7rZn6kmeyk|382|Golpe por ligação
YAA4Yb3QOrM|375|Golpes na internet
vTLINNwjFjg|444|Aviso falso de atualização$txt$;
  perguntas jsonb := $json$[{"aula":"aula-01","enunciado":"Qual ajuste mexer primeiro para enxergar melhor?","opcoes":["O tamanho da fonte, que aumenta só as letras","O tamanho da tela, que aumenta tudo junto","O volume do celular, até ficar no máximo","O papel de parede, para uma foto mais clara"],"correta":0,"explicacao":"Se você aumenta a tela inteira primeiro, os ícones ficam grandes e tudo bagunça."},{"aula":"aula-02","enunciado":"Por que usar o Wi-Fi de casa em vez dos dados móveis?","opcoes":["Porque os dados móveis só funcionam de noite","Porque o Wi-Fi funciona em qualquer rua do país","Porque sem Wi-Fi o celular não faz ligação","Porque os dados têm limite e gastam mais bateria"],"correta":3,"explicacao":"A aula mostra como saber em qual rede você está."},{"aula":"aula-05","enunciado":"Para que serve o contato de emergência?","opcoes":["Para guardar a senha do banco na tela inicial","Para receber propaganda de planos de saúde","Para ligar rápido, mesmo com a tela bloqueada","Para o celular desligar quando estiver em perigo"],"correta":2,"explicacao":"Escolha uma pessoa da família ou alguém de confiança."},{"aula":"aula-06","enunciado":"Quem pode ajudar você a liberar o Pix no aplicativo do banco?","opcoes":["Uma pessoa que ligou oferecendo ajuda","Só um funcionário do seu banco, na agência","Quem mandou um link pelo WhatsApp","Um desconhecido na fila do caixa"],"correta":1,"explicacao":"E, antes de confirmar um Pix, confira sempre o nome de quem vai receber."},{"aula":"aula-07","enunciado":"Chegou: Oi, vó, troquei de número, preciso de um Pix hoje. O que fazer?","opcoes":["Ligar para o número antigo da pessoa","Mandar o dinheiro e ligar depois","Responder pedindo a conta para pagar","Salvar o número novo e esperar"],"correta":0,"explicacao":"Número novo, pressa e pedido de dinheiro são os três sinais do golpe."},{"aula":"aula-07","enunciado":"Você já mandou o dinheiro ao golpista. Qual é o primeiro passo?","opcoes":["Esperar alguns dias para ver se o dinheiro volta","Mandar mais dinheiro para liberar o primeiro","Apagar a conversa para ninguém ficar sabendo","Avisar o banco na hora e pedir a devolução do Pix"],"correta":3,"explicacao":"Quanto mais rápido, maior a chance. Guarde as provas e registre o boletim de ocorrência."},{"aula":"aula-08","enunciado":"O que a confirmação em duas etapas faz no WhatsApp?","opcoes":["Manda as mensagens duas vezes seguidas","Deixa a sua foto aberta para todos","Cria uma senha extra que só você sabe","Apaga os contatos que você não usa"],"correta":2,"explicacao":"Não use data de nascimento, e guarde bem essa senha."},{"aula":"aula-09","enunciado":"Alguém liga do posto de saúde e pede o código que chegou no seu celular. O que é?","opcoes":["Um cadastro normal do posto de saúde","Golpe para roubar o seu WhatsApp","Uma pesquisa obrigatória do governo","Um aviso de que a consulta foi marcada"],"correta":1,"explicacao":"Esse código é a chave da sua conta. Não passe para ninguém."},{"aula":"aula-10","enunciado":"Ligaram e perguntaram: com quem eu falo? Qual é a melhor resposta?","opcoes":["Perguntar com quem a pessoa quer falar","Dizer o seu nome completo e o CPF","Confirmar o endereço e a data de nascimento","Passar o telefone de outra pessoa da família"],"correta":0,"explicacao":"Quem liga precisa saber com quem quer falar. Não entregue seus dados."},{"aula":"aula-11","enunciado":"A mensagem dá um prêmio e pede para enviar a dez amigos. O que pensar?","opcoes":["Que é uma promoção de verdade","Que é preciso enviar bem rápido","Que o banco está dando presente","Que quase sempre é golpe"],"correta":3,"explicacao":"Não abra o link. Se quiser conferir, procure você mesmo o site da loja."},{"aula":"aula-12","enunciado":"Apareceu um aviso para atualizar o leitor de PDF no meio de um vídeo. O que é?","opcoes":["Um defeito grave no celular","Uma ordem do fabricante do aparelho","Propaganda disfarçada de aviso","Um aviso do seu banco sobre a conta"],"correta":2,"explicacao":"Não aperte. O celular atualiza os aplicativos sozinho, no Wi-Fi e carregando."}]$json$;
  antigo record; v_curso uuid; v_mod uuid; v_quiz uuid; v_aula text; l text; p text[]; q record; n int := 0;
begin
  if exists (select 1 from public.cursos where slug = 'celular-sem-medo-antigo') then return; end if;
  select * into antigo from public.cursos where slug = 'celular-sem-medo';
  if not found then raise exception 'Curso celular-sem-medo não encontrado'; end if;
  update public.cursos set slug = 'celular-sem-medo-antigo', titulo = antigo.titulo || ' (antigo)', status = 'rascunho' where id = antigo.id;
  update public.quizzes set status = 'rascunho' where curso_id = antigo.id;

  insert into public.cursos (slug, trilha_id, titulo, subtitulo, descricao, categoria_comunidade, instrutor_nome, formato, criterio_conclusao, ordem, status, demo, fonte_nome, para_quem, emite_comprovante, nota_minima)
  values ('celular-sem-medo', antigo.trilha_id, 'Celular sem Medo', 'Para a pessoa idosa usar o celular e não cair em golpe',
    'Aulas curtas e sem pressa, para quem tem mais idade. Primeiro, o básico: aumentar a letra, usar a internet, o WhatsApp, a chamada de vídeo e o Pix. Depois, seis aulas sobre golpes: como reconhecer, o que responder e o que fazer se você já caiu em um.',
    'inclusao_digital', 'Digital Sem Nó, NCD UFES e Bruno Siqueira', 'sob_demanda', 'todas_aulas', antigo.ordem, 'publicado', false, 'Digital Sem Nó, NCD UFES e Bruno Siqueira', 'participantes', true, 70)
  returning id into v_curso;
  insert into public.modulos (curso_id, titulo, ordem) values (v_curso, 'Videoaulas', 1) returning id into v_mod;
  foreach l in array string_to_array(aulas_txt, E'\n') loop
    n := n + 1;
    p := string_to_array(l, '|');
    insert into public.aulas (modulo_id, curso_id, slug, titulo, midia_provedor, midia_id, duracao_seg, aberta, ordem)
    values (v_mod, v_curso, 'aula-' || lpad(n::text, 2, '0'), p[3], 'youtube', p[1], p[2]::int, true, n);
  end loop;
  update public.cursos set carga_horaria_min = (select round(sum(duracao_seg) / 60.0) from public.aulas where curso_id = v_curso) where id = v_curso;

  insert into public.quizzes (titulo, descricao, curso_id, status, demo)
  values ('Prova final – Celular sem Medo', 'Acerte pelo menos 70% para receber o certificado. Pode refazer quantas vezes quiser.', v_curso, 'publicado', false)
  returning id into v_quiz;
  for q in select value as v, ordinality - 1 as ordem from jsonb_array_elements(perguntas) with ordinality loop
    select titulo into v_aula from public.aulas where curso_id = v_curso and slug = q.v->>'aula';
    if not found then raise exception 'Aula não encontrada: %', q.v->>'aula'; end if;
    insert into public.quiz_perguntas (quiz_id, enunciado, opcoes, correta, explicacao, referencia, ordem)
    values (v_quiz, q.v->>'enunciado', q.v->'opcoes', (q.v->>'correta')::smallint, q.v->>'explicacao', 'Vídeo: ' || v_aula, q.ordem);
  end loop;
end $mig$;

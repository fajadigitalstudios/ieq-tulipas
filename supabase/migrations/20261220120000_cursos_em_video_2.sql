-- Completa Financeiro e Tecnologia no Espaço Cidadania e acerta a categoria de dois cursos antigos.
update public.cursos set categoria_comunidade = 'financas' where slug = 'financas-pessoais' and categoria_comunidade is null;
update public.cursos set categoria_comunidade = 'frances' where slug = 'frances-para-iniciantes' and categoria_comunidade is null;
update public.cursos set categoria_comunidade = 'inclusao_digital' where slug = 'informatica-basica';

do $mig$
declare
  dados jsonb := $json$[
{"slug":"eu-e-meu-dinheiro","titulo":"Eu e Meu Dinheiro","sub":"Histórias curtas do Banco Central sobre escolhas de todo dia.","desc":"Cinco histórias para assistir em família e conversar sobre dinheiro. Depois de cada uma, um vídeo curto traz perguntas para pensar.","canal":"Banco Central do Brasil","pl":"PLhqfgkxuHXh7DCFzdNt3htR_0nJr8QAlj","cat":"financas","ordem":23,
"aulas":"FdTip4SdWMw|260|Eu vou levar\n8bF4sRyAjdA|61|Para pensar: Eu vou levar\nk6O554uP2Kc|368|Duas vezes Judite\n9KVR2gj-6Xs|83|Para pensar: Duas vezes Judite\nb7usobdYpso|263|O pão da avó\nG7rxjUp0mks|75|Para pensar: O pão da avó\nHQ2HZdJNhm8|309|Filhos da Mama\nQamuJoMftEA|70|Para pensar: Filhos da Mama\nX1UZuQ8h30o|253|O piano ou a Aninha\nzStR67kTLuU|97|Para pensar: O piano ou a Aninha"},
{"slug":"dinheiro-para-criancas","titulo":"Dinheiro para Crianças","sub":"A Turma da Mônica ensina a cuidar do dinheiro.","desc":"Seis desenhos bem curtos do Sicredi com a Turma da Mônica, para os pais assistirem com os filhos.","canal":"Sicredi","pl":"PLRrDx3q9i--4UBzQ0aPtSQI0oBAxfcyGC","cat":"financas","ordem":24,
"aulas":"_HeXbeqvFf8|102|De onde vem o dinheiro\nNR-TB1jol_s|104|Aprendendo a economizar\nVT82flgfG_w|103|Formas de economizar\n7v10sPwWo4s|101|Orçamento familiar\nS7l-Q51-fL0|104|Prevenção e proteção\nQF_bL2_yamA|101|A recompensa de quem sabe administrar"},
{"slug":"seguranca-contra-golpes","titulo":"Segurança contra Golpes","sub":"Aprenda a reconhecer um golpe antes de cair nele.","desc":"Golpes no WhatsApp, lojas falsas, senhas, notícias falsas e o que fazer se você cair em um golpe.","canal":"Kultivi","pl":"PLM5UpEyQrdSE","cat":"inclusao_digital","ordem":25,
"aulas":"WjhlS6df8CY|825|Por que a segurança digital importa\nxe7i5Y-2_ho|730|Como os golpistas pensam e agem\n1qEkb7xMmpY|763|Palavras da segurança digital\nkXBMPZkM2L8|698|Phishing: a isca digital\nAecLioa3aJI|943|Praticando: identifique o phishing\nOmQ6SHxwFSs|622|Senhas fortes\nfz0znafEw2A|647|Golpes nas redes sociais e no WhatsApp\nSrhiugDTF84|670|Segurança nas redes sociais\ncqteWlXJ-7w|717|Compras online e lojas falsas\nr5P3q6iAjC4|706|Protegendo seus dados\nWXIv2xGU-RY|705|Navegação segura e Wi-Fi público\noYRGqPcm7yQ|716|Notícias falsas\nV0K2ZP72NxM|714|O que fazer se você cair em um golpe\nzFe0BXWPE2I|816|Seu plano de ação"},
{"slug":"canva-para-iniciantes","titulo":"Canva para Iniciantes","sub":"Crie artes pelo celular, mesmo sem saber desenhar.","desc":"Logotipo, post para rede social, apresentação e panfleto feitos no aplicativo do Canva.","canal":"Prime Cursos do Brasil","pl":"PLFKhhNd35zq8-lKJ6lyUbuOtu2cPKxPtv","cat":"criatividade","ordem":26,
"aulas":"wDNX27ZxV4o|137|Introdução\nqFDCUERBsRU|157|Como se registrar\n2tG9TT2vhZk|289|Conhecendo o aplicativo\nwUqeBL41xu8|1236|Criando um logotipo\nI2l-oqys_Rs|703|Formatos\n08Z5VLkWV50|2083|Criando um post para o Instagram\nf-ttlHSGxe8|1258|Textos e efeito de lupa\nBUPXIOg6VpA|1645|Apresentação de slides\nAqn3qzyb29k|1258|Edição de imagens\nORN1dfuiMh0|1141|Papel timbrado\nrmzfTFu9O_Q|807|Panfleto\nxOcjYP8-7iI|394|Quanto cobrar pela arte"}
]$json$;
  c jsonb; v_curso uuid; v_mod uuid;
begin
  for c in select * from jsonb_array_elements(dados) loop
    insert into public.cursos (slug, trilha_id, titulo, subtitulo, descricao, categoria_comunidade, instrutor_nome, formato, criterio_conclusao, ordem, status, demo, fonte_nome, playlist_url, para_quem)
    values (c->>'slug', (select id from public.trilhas where slug = 'comunidade'), c->>'titulo', c->>'sub', c->>'desc', c->>'cat', c->>'canal', 'sob_demanda', 'todas_aulas', (c->>'ordem')::int, 'publicado', false, c->>'canal', 'https://www.youtube.com/playlist?list=' || (c->>'pl'), 'participantes')
    returning id into v_curso;
    insert into public.modulos (curso_id, titulo, ordem) values (v_curso, 'Videoaulas', 1) returning id into v_mod;
    insert into public.aulas (modulo_id, curso_id, slug, titulo, midia_provedor, midia_id, duracao_seg, aberta, ordem)
    select v_mod, v_curso, 'aula-' || lpad(n::text, 2, '0'), split_part(l, '|', 3), 'youtube', split_part(l, '|', 1), split_part(l, '|', 2)::int, true, n
    from string_to_table(c->>'aulas', E'\n') with ordinality x(l, n);
    update public.cursos set carga_horaria_min = (select round(sum(duracao_seg) / 60.0) from public.aulas where curso_id = v_curso) where id = v_curso;
  end loop;
end $mig$;

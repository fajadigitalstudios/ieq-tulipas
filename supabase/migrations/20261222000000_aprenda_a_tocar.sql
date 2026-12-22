-- Aprenda a tocar e cantar: 100 louvores evangélicos em português. A letra aparece pelo quadro oficial do Genius
-- (só o número da música fica aqui, nunca o texto). A ordem segue os acessos no Vagalume em dezembro de 2026.
-- A coluna letra_url fica guardada, sem uso no site.
alter table public.louvores add column genius_id integer constraint louvores_genius_id check (genius_id > 0);

update public.louvores set ordem = 999 where slug = 'firme-nas-promessas';
update public.louvores l set genius_id = v.g, ordem = v.o from (values
('porque-ele-vive',11362975,1),
('preciso-de-ti',11261854,4),
('nada-alem-do-sangue',1994215,21),
('raridade',4513311,35),
('galileu',12000289,37),
('deus-de-promessas',1990106,39),
('ressuscita-me',797652,57),
('bondade-de-deus',9379241,61),
('lugar-secreto',3367469,81),
('ousado-amor',4387049,92),
('a-casa-e-sua',8226682,93),
('faz-chover',12395174,94),
('grandes-coisas',12444972,95),
('maranata',4047254,96),
('me-atraiu',9173748,97),
('pode-morar-aqui',12739359,98),
('teu-santo-nome',2057174,99),
('todavia-me-alegrarei',4681510,100)) v(slug, g, o) where l.slug = v.slug;

insert into public.louvores (slug, titulo, artista, youtube_id, genius_id, ordem, status)
select v.slug, v.titulo, v.artista, v.yt, v.g, v.o, 'publicado' from (values
('grato-a-ti','Grato a Ti','Harpa Cristã','L-hczzR6FL4',11598327,2),
('vem-chegando-o-natal','Vem Chegando o Natal','Aline Barros','lHUHXlFIAz8',798270,3),
('grandioso-es-tu','Grandioso És Tu','Harpa Cristã','DpEky53kS8E',12483970,5),
('consagracao','Consagração','Aline Barros','IsRkz3XPtOc',797598,6),
('eu-navegarei','Eu Navegarei','Gabriela Rocha','nSvxVCdj_gU',4387131,7),
('bem-mais-que-tudo','Bem Mais que Tudo','Aline Barros','K9wXc0FWITM',1756227,8),
('pra-sempre','Pra Sempre','Fernandinho','WrhDX3um7KA',10385660,9),
('esse-adorador','Esse Adorador','Shirley Carvalhaes','QuTgTfGfXe8',4580432,10),
('alvo-mais-que-a-neve','Alvo Mais que a Neve','Harpa Cristã','bYDuRkOF53M',11459576,11),
('puro-nardo','Puro Nardo','Fernanda Brum','ESU8y-VDBYE',1227250,12),
('santidade','Santidade','Aline Barros','e4TJNh_ipVQ',10961740,13),
('vencendo-vem-jesus','Vencendo Vem Jesus','Harpa Cristã','IP954cHHYIY',10710541,14),
('manancial','Manancial','Diante do Trono','t7S4BWWMT8g',1994901,15),
('a-alma-abatida','A Alma Abatida','Harpa Cristã','jMqtCvnp-us',11598300,16),
('com-muito-louvor','Com Muito Louvor','Cassiane','440SucDfC2Y',1489075,17),
('portoes-celestiais','Portões Celestiais','Rose Nascimento','lpud-4kOZtY',8119736,18),
('primeira-essencia','Primeira Essência','Aline Barros','HN55iqXQtiQ',6046941,19),
('a-ele-a-gloria','A Ele a Glória','Gabriela Rocha','9p3qBC3VotM',10250922,20),
('dono-de-tudo','Dono de Tudo','Shirley Carvalhaes','sdkugYrn1kw',5958206,22),
('te-agradeco','Te Agradeço','Diante do Trono','JxelK0iWXpw',1027934,23),
('depois-da-cruz','Depois da Cruz','Aline Barros','FqBZA-O9VbE',13144284,24),
('os-sonhos-de-deus','Os Sonhos de Deus','Ludmila Ferber','nzKMlDnrgcw',1714856,25),
('palavras','Palavras','Lauriete','La2-W-Ex6q4',1121914,26),
('um-quebrantado-coracao','Um Quebrantado Coração','Fernanda Brum','o1c45nVKkJk',11672935,27),
('fala-jesus-querido','Fala Jesus Querido','Harpa Cristã','knxis0BF-dw',11600931,28),
('jardim-da-inocencia','Jardim da Inocência','Paulo Cesar Baruk','CVOQNLX5Hlg',2086890,29),
('hino-da-vitoria','Hino da Vitória','Cassiane','8nQPppFJ5_Y',1398069,30),
('ainda-que-a-figueira','Ainda que a Figueira','Fernandinho','1DzK7Wm3IcE',1994135,31),
('aclame-ao-senhor','Aclame ao Senhor','Diante do Trono','U4l40DvaeGw',797600,32),
('consolador','Consolador','Damares','c0n4_gwENyY',8249775,33),
('plano-perfeito','Plano Perfeito','Renascer Praise','OtDvlKRgJrc',11308435,34),
('arde-outra-vez','Arde Outra Vez','Thalles Roberto','_pnAJPnp_Jw',1993854,36),
('sobrevivi','Sobrevivi','Shirley Carvalhaes','1S6UoPP2EAA',4937134,38),
('jeova-jireh','Jeová Jireh','Aline Barros','YyFd_dXy494',7619011,40),
('a-mensagem-da-cruz','A Mensagem da Cruz','Harpa Cristã','MEJh6uDg2Zg',12520875,41),
('gratidao','Gratidão','fhop music','CCtkPFPFKBo',12194559,42),
('me-ama','Me Ama','Diante do Trono','ix5kXoa3x1s',2002463,43),
('500-graus','500 Graus','Cassiane','XCHmSkoRW0I',2065510,44),
('rei-da-gloria','Rei da Glória','Aline Barros','I8xWM1DrQgM',797476,45),
('espirito-santo','Espírito Santo','Fernanda Brum','ZB_e2yp3oxM',1000838,46),
('minha-bencao','Minha Bênção','Cassiane','JLXdKmd1QDM',1818375,47),
('deus-esta-contigo','Deus Está Contigo','Rose Nascimento','JKkqPa6TTIc',7935882,48),
('deus-do-impossivel','Deus do Impossível','Aline Barros','bRhdSkauNGk',797362,49),
('eu-e-minha-casa','Eu e Minha Casa','André Valadão','UViEc3iF1eo',813206,50),
('lindo-coral','Lindo Coral','Bruna Karla','SGD-Jf9nmJQ',6273524,51),
('nada-pode-calar-um-adorador','Nada Pode Calar um Adorador','Eyshila','P8FD-mfJ6tI',8140788,52),
('yeshua','Yeshua','Fernandinho','NkSseoTMlE4',12381920,53),
('deus-cuida-de-mim','Deus Cuida de Mim','Kleber Lucas','MChPw45GKL8',1669121,54),
('joao-viu','João Viu','Andréa Fontes','UEjyOr1cW9M',5940364,55),
('estou-contigo','Estou Contigo','Shirley Carvalhaes','1VF4gwZ2Z6c',4994054,56),
('aos-olhos-do-pai','Aos Olhos do Pai','Diante do Trono','LOiQ5BvDlSw',1445449,58),
('tua-palavra','Tua Palavra','Aline Barros','7RFjCl9zdM0',13136044,59),
('amigo-espirito-santo','Amigo Espírito Santo','Cassiane','uuOIiyATSCc',12212984,60),
('vitoria-no-deserto','Vitória no Deserto','Aline Barros','DWttGhqtdLY',12592701,62),
('nunca-pare-de-lutar','Nunca Pare de Lutar','Ludmila Ferber','BbY4opAD_o8',1657370,63),
('sete-trombetas','Sete Trombetas','Lauriete','rKi6AceExAs',5473641,64),
('minha-oferta','Minha Oferta','Fernanda Brum','ApeF47q876U',11587494,65),
('o-amor-do-nosso-deus','O Amor do Nosso Deus','Diante do Trono','tizLdaiwFTA',1042100,66),
('o-poder-do-teu-amor','O Poder do Teu Amor','Aline Barros','y1CYjbWssAA',786213,67),
('uma-nova-historia','Uma Nova História','Fernandinho','SdkWBHLHTgg',10385462,68),
('deus-provera','Deus Proverá','Shirley Carvalhaes','4J3ZWNokvBQ',5119619,69),
('bencaos-que-nao-tem-fim','Bênçãos que Não Têm Fim','Isadora Pompeo','Xq_07hEF2AQ',9739124,70),
('cantai-ao-senhor','Cantai ao Senhor','Paulo Cesar Baruk','2PTV43skduA',5808475,71),
('todo-poderoso','Todo Poderoso','Cassiane','jkp2ZO5cQME',984433,72),
('em-tua-presenca','Em Tua Presença','Nívea Soares','jQBNT9VnAWo',2231049,73),
('o-deus-que-faz','O Deus que Faz','Damares','FYDd5Lw9-xU',11606007,74),
('sempre-fiel','Sempre Fiel','Rose Nascimento','1HAuuBpRUUI',7935890,75),
('cancao-do-ceu','Canção do Céu','Anderson Freire','w2UhlwC0jyg',2234532,76),
('poder-pra-salvar','Poder pra Salvar','Aline Barros','gDH0tT730UA',797389,77),
('eu-escolho-deus','Eu Escolho Deus','Thalles Roberto','xpXGBmAS6fQ',4113346,78),
('pela-fe','Pela Fé','André Valadão','SQutO7rQGtw',1981928,79),
('o-lamento-de-israel','O Lamento de Israel','Sérgio Lopes','nwgg0_YPetE',14181516,80),
('tempo-de-crescer','Tempo de Crescer','Fernanda Brum','Q59tz0lL_EA',1309668,82),
('sou-humano','Sou Humano','Bruna Karla','cQDcVSyhvaY',1856008,83),
('rendido-estou','Rendido Estou','Aline Barros','lLRYt9d-a4c',9604931,84),
('coracao-igual-ao-teu','Coração Igual ao Teu','Diante do Trono','YKOU5lqwxHc',978687,85),
('todas-as-coisas','Todas as Coisas','Fernandinho','HrdDc0no4Jw',1950950,86),
('tua-graca-me-basta','Tua Graça Me Basta','Davi Sacer','9TlqKL92oU4',2125335,87),
('santificacao','Santificação','Elaine Martins','k43fQL9Btes',3505604,88),
('oferta-agradavel-a-ti','Oferta Agradável a Ti','Cassiane','GCOCCXQByLc',1827138,89),
('ao-unico','Ao Único','Aline Barros','60CuZyzGf5U',798300,90),
('tudo-entregarei','Tudo Entregarei','Cantor Cristão','G5yFYbBpMR8',12520888,91)) v(slug, titulo, artista, yt, g, o);

create or replace function public.ver_repertorio(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('titulo', r.titulo, 'data', r.data, 'louvores', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'titulo', l.titulo, 'artista', l.artista, 'youtube_id', l.youtube_id, 'letra_url', l.letra_url, 'genius_id', l.genius_id,
      'tem_cifra', coalesce(btrim(l.cifra), '') <> '', 'tom', coalesce(nullif(i.v ->> 'tom', ''), l.tom), 'obs', i.v ->> 'obs') order by i.n)
    from jsonb_array_elements(r.itens) with ordinality i(v, n) join public.louvores l on l.id::text = i.v ->> 'id' and l.status = 'publicado'), '[]'::jsonb))
  from public.repertorios r where r.codigo = p_codigo
$$;

-- O painel de acessos conta a área nova junto dos louvores
create or replace function public.secao_do_site(p text) returns text language sql immutable set search_path = '' as $$
  select case
    when p = '/' or p = '/hoje' then 'inicio'
    when p ~ '^/kids' then 'kids'
    when p ~ '^/tocar' or p ~ '^/assistir/(louvores|playlists)' then 'louvores'
    when p ~ '^/assistir' then 'mensagens'
    when p ~ '^/estudar/biblia' then 'biblia'
    when p ~ '^/estudar/planos' or p ~ '^/devocional' then 'devocional'
    when p ~ '^/estudar/trilhas' or p ~ '^/certificado' then 'trilhas'
    when p ~ '^/estudar/(jogos|quiz)' then 'jogos'
    when p ~ '^/estudar' or p ~ '^/downloads' then 'estudar'
    when p ~ '^/agenda' then 'agenda'
    when p ~ '^/fotos' then 'fotos'
    when p ~ '^/(blog|avisos)' then 'blog'
    when p ~ '^/igreja/grupos' then 'grupos'
    when p ~ '^/igreja/empresarios' then 'empresarios'
    when p ~ '^/igreja/contribua' then 'contribua'
    when p ~ '^/(oracoes|testemunhos)' then 'oracoes'
    when p ~ '^/(igreja|sou-novo|contato)' then 'igreja'
    when p ~ '^/(perfil|entrar|cadastro)' then 'conta'
    else 'outros'
  end;
$$;

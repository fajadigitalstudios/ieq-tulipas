-- Louvores para tocar: vídeo e link da cifra no Cifra Club. Letra e cifra dentro do site só com a autorização anotada.
create table public.louvores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  titulo text not null check (char_length(titulo) between 1 and 120),
  artista text check (char_length(artista) <= 120),
  youtube_id text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  cifra_url text check (cifra_url ~ '^https://www\.cifraclub\.com\.br/[a-z0-9/-]+$'),
  tom text check (tom ~ '^[A-G][#b]?m?$'),
  cifra text check (char_length(cifra) <= 20000),
  autorizacao text check (char_length(autorizacao) <= 300),
  status public.status_publicacao not null default 'rascunho',
  ordem int not null default 0,
  criado_em timestamptz not null default now(),
  constraint louvores_cifra_autorizada check (coalesce(btrim(cifra), '') = '' or char_length(btrim(coalesce(autorizacao, ''))) >= 5)
);
alter table public.louvores enable row level security;
create policy "louvores: público" on public.louvores for select using (public.visivel(status, null) or public.e_equipe());
create policy "louvores: editor" on public.louvores for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create trigger louvores_auditoria after insert or delete or update on public.louvores for each row execute function public.auditar_conteudo();

-- Karaokê: vídeos de playback com letra do YouTube, separados por estilo
create table public.karaoke_musicas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 120),
  artista text check (char_length(artista) <= 120),
  estilo text not null check (estilo in ('adoracao','animado','pentecostal','sertanejo','forro','pagode','rock','rap','harpa','classicos')),
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  status public.status_publicacao not null default 'rascunho',
  ordem int not null default 0,
  criado_em timestamptz not null default now()
);
create index karaoke_estilo on public.karaoke_musicas (estilo, ordem);
alter table public.karaoke_musicas enable row level security;
create policy "karaoke: público" on public.karaoke_musicas for select using (public.visivel(status, null) or public.e_equipe());
create policy "karaoke: editor" on public.karaoke_musicas for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
create trigger karaoke_auditoria after insert or delete or update on public.karaoke_musicas for each row execute function public.auditar_conteudo();

-- Quem monta repertório: editor, super admin, líder ou colaborador do grupo Louvor
create function public.monta_repertorio() returns boolean language sql stable security definer set search_path = '' as $$
  select public.tem_papel('editor') or exists (
    select 1 from public.grupo_membros m join public.grupos g on g.id = m.grupo_id
    where m.user_id = (select auth.uid()) and m.status = 'ativo' and m.funcao in ('lider', 'colaborador') and g.slug = 'louvor')
$$;
revoke all on function public.monta_repertorio() from public, anon;
grant execute on function public.monta_repertorio() to authenticated;

create table public.repertorios (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  titulo text not null check (char_length(titulo) between 1 and 80),
  data date,
  itens jsonb not null default '[]' check (jsonb_typeof(itens) = 'array' and jsonb_array_length(itens) <= 30 and pg_column_size(itens) < 20000),
  criado_por uuid default auth.uid() references auth.users (id) on delete set null,
  criado_em timestamptz not null default now()
);
alter table public.repertorios enable row level security;
revoke all on public.repertorios from anon;
create policy "repertorios: quem monta" on public.repertorios for all to authenticated using (public.monta_repertorio()) with check (public.monta_repertorio());
create trigger repertorios_auditoria after insert or delete or update on public.repertorios for each row execute function public.auditar_conteudo();

-- A banda abre pelo link, sem login. Só devolve a lista daquele código.
create function public.ver_repertorio(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('titulo', r.titulo, 'data', r.data, 'louvores', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.id, 'slug', l.slug, 'titulo', l.titulo, 'artista', l.artista, 'youtube_id', l.youtube_id, 'cifra_url', l.cifra_url,
      'tem_cifra', coalesce(btrim(l.cifra), '') <> '', 'tom', coalesce(nullif(i.v ->> 'tom', ''), l.tom), 'obs', i.v ->> 'obs') order by i.n)
    from jsonb_array_elements(r.itens) with ordinality i(v, n) join public.louvores l on l.id::text = i.v ->> 'id' and l.status = 'publicado'), '[]'::jsonb))
  from public.repertorios r where r.codigo = p_codigo
$$;
revoke all on function public.ver_repertorio(text) from public;
grant execute on function public.ver_repertorio(text) to anon, authenticated;

insert into public.louvores (slug, titulo, artista, youtube_id, cifra_url, status, ordem) values
('lugar-secreto','Lugar Secreto','Gabriela Rocha','YnrN0o0lubM','https://www.cifraclub.com.br/gabriela-rocha/lugar-secreto/','publicado',1),
('me-atraiu','Me Atraiu','Gabriela Rocha','Z6cONvRUFZQ','https://www.cifraclub.com.br/gabriela-rocha/me-atraiu/','publicado',2),
('teu-santo-nome','Teu Santo Nome','Gabriela Rocha','E3Y7sDChX9s','https://www.cifraclub.com.br/gabriela-rocha/teu-santo-nome/','publicado',3),
('preciso-de-ti','Preciso de Ti','Diante do Trono','Hy6QJ6LJW2I','https://www.cifraclub.com.br/diante-do-trono/preciso-de-ti/','publicado',4),
('ressuscita-me','Ressuscita-me','Aline Barros','1vUXTdlwhK8','https://www.cifraclub.com.br/aline-barros/ressuscita-me/','publicado',5),
('faz-chover','Faz Chover','Fernandinho','f097WHc7h3g','https://www.cifraclub.com.br/fernandinho/faz-chover/','publicado',6),
('grandes-coisas','Grandes Coisas','Fernandinho','5WxNEs9fxG0','https://www.cifraclub.com.br/fernandinho/grandes-coisas/','publicado',7),
('galileu','Galileu','Fernandinho','9YC8iDNpyYU','https://www.cifraclub.com.br/fernandinho/galileu/','publicado',8),
('nada-alem-do-sangue','Nada Além do Sangue','Fernandinho','8JOvwxAZ-zo','https://www.cifraclub.com.br/fernandinho/nada-alem-do-sangue/','publicado',9),
('raridade','Raridade','Anderson Freire','Tqdi6BZUWr4','https://www.cifraclub.com.br/anderson-freire/raridade/','publicado',10),
('bondade-de-deus','Bondade de Deus','Isaías Saad','mZ9yZYo9Mmk','https://www.cifraclub.com.br/isaias-saad/bondade-de-deus/','publicado',11),
('ousado-amor','Ousado Amor','Isaías Saad','wSKKEAnLTDw','https://www.cifraclub.com.br/isaias-saad/ousado-amor/','publicado',12),
('todavia-me-alegrarei','Todavia Me Alegrarei','Leandro Soares','rNBedSCKwVc','https://www.cifraclub.com.br/leandro-soares/todavia-me-alegrarei/','publicado',13),
('deus-de-promessas','Deus de Promessas','Davi Sacer','meiqsELWxNs','https://www.cifraclub.com.br/davi-sacer/deus-de-promessas/','publicado',14),
('maranata','Maranata','Ministério Avivah','hlhMGWS383s','https://www.cifraclub.com.br/ministerio-avivah/maranata/','publicado',15),
('a-casa-e-sua','A Casa É Sua','Casa Worship','5QHF5OQeFOs','https://www.cifraclub.com.br/casa-worship/a-casa-e-sua/','publicado',16),
('pode-morar-aqui','Pode Morar Aqui','Theo Rubia','n0fDvJAyrQ8','https://www.cifraclub.com.br/theo-rubia/pode-morar-aqui/','publicado',17),
('porque-ele-vive','Porque Ele Vive','Harpa Cristã 545','tVx6KHWz0HU','https://www.cifraclub.com.br/harpa-crista/porque-ele-vive/','publicado',18),
('firme-nas-promessas','Firme nas Promessas','Harpa Cristã 107','xAQscRpZCFo','https://www.cifraclub.com.br/harpa-crista/firme-nas-promessas/','publicado',19);

insert into public.karaoke_musicas (estilo, ordem, titulo, artista, youtube_id, status)
select e, o, t, a, y, 'publicado' from (values
('adoracao',1,'Lugar Secreto','Gabriela Rocha','72HAMg4koCE'),('adoracao',2,'Bondade de Deus','Isaías Saad','RSRvLu6qTJE'),('adoracao',3,'Ousado Amor','Isaías Saad','X46XhQ8o0vQ'),('adoracao',4,'Raridade','Anderson Freire','eLa3ZALKwJs'),('adoracao',5,'Deus Cuida de Mim','Kleber Lucas','01Q8ug7IdcI'),('adoracao',6,'Eu Só Quero Adorar','Gerson Rufino','uUndiYe3M_M'),('adoracao',7,'Espírito Santo','Fernanda Brum','A9_DDJ2LbYE'),
('animado',1,'Grandes Coisas','Fernandinho','U78ZlBTCSFY'),('animado',2,'Uma Nova História','Fernandinho','ALYrpun_mCo'),('animado',3,'Todas as Coisas','Fernandinho','bgq5kWiK150'),('animado',4,'Mil Graus','Renascer Praise','DcnfVSZyD_A'),('animado',5,'Galileu','Fernandinho','UfixborKt5Q'),('animado',6,'Meu Mestre','Irmão Lázaro','vJidQbphXLI'),('animado',7,'Deus da Minha Vida','Thalles Roberto','XJpbyYsnmR0'),
('pentecostal',1,'Medley Corinhos de Fogo','Midian Lima','pSuWtlj-XFU'),('pentecostal',2,'Divisa de Fogo','Fogo no Pé','nMAV6RYjJMg'),('pentecostal',3,'Corinho de Fogo','Ronaldo Rodrigues','lvznAdRcgW4'),('pentecostal',4,'Os Pentecostais','Porta Aberta','pmmSTJJvV5w'),('pentecostal',5,'Fogo Puro','Ednaldo do Rio','9L6p1aXy85c'),('pentecostal',6,'Não Sou Celebridade','Muro de Fogo','4JRZJ_fiMws'),
('sertanejo',1,'Chuva de Poder','André e Felipe','nj3FXciej2I'),('sertanejo',2,'Você É Especial','Daniel e Samuel','Cr7FuAbmtC8'),('sertanejo',3,'A Ponte Vai Surgir','Daniel e Samuel','vw4uys37exY'),('sertanejo',4,'Porque Ele Vive','Versão sertanejo raiz','QqqxGQA6ARI'),('sertanejo',5,'O Escudo','Versão country','e_Z8qshz_YE'),
('forro',1,'Eu Só Quero Adorar','Versão forró','YRNbkv_sUAE'),('forro',2,'Ele Não Desiste de Você','Versão forró','wUNboYcE_-I'),('forro',3,'O Escudo','Versão forró','A9hrfi45Pqo'),('forro',4,'Todas as Coisas','Versão forró','Y_W8xs7wcus'),('forro',5,'Vai Passar','Versão forró','TBgqfSYGj-Q'),
('pagode',1,'Bondade de Deus','Versão pagode','1z2G6o3zDOI'),('pagode',2,'Deserto','Versão pagode','HrltYKiLkQQ'),('pagode',3,'Raridade','Versão pagode','TFunRs2JuLU'),('pagode',4,'Ruja o Leão','Versão pagode','YcCV7rek48Q'),('pagode',5,'Em Teus Braços','Versão pagode','7WqSHOESW9w'),('pagode',6,'Algo Novo','Versão pagode','7k7WRRyIFqA'),('pagode',7,'Porque Ele Vive','Versão samba','oUSBKN2_zd4'),
('rock',1,'O Tempo','Oficina G3','x4DxwvBZ-9M'),('rock',2,'Espelhos Mágicos','Oficina G3','PR9NfCV_Ukg'),('rock',3,'Aos Pés da Cruz','Oficina G3','spEp-TyXqE0'),('rock',4,'Incondicional','Oficina G3','_-E4R9F4-iw'),('rock',5,'Perfeito Amor','Oficina G3','eA_S_wSU7RA'),
('rap',1,'Árvore de Bons Frutos','Pregador Luo','A1fU-5PvNE4'),('rap',2,'Último Dia','Pregador Luo','q7GrcNjcWco'),('rap',3,'Já Posso Suportar','Pregador Luo','UvYq_WEAYu8'),('rap',4,'Naquela Sala','Ao Cubo','LDN8B5nwVWw'),('rap',5,'Jesus Nunca Desiste','Trap gospel','av7dFTzpWxk'),
('harpa',1,'A Mensagem da Cruz','Harpa Cristã 291','vpuO4Wb-bQQ'),('harpa',2,'Porque Ele Vive','Harpa Cristã 545','8t3666Xe7Wo'),('harpa',3,'Pelo Sangue','Harpa Cristã 192','rFZQF10Tyks'),('harpa',4,'Um Pendão Real','Harpa Cristã 46','4SXOVPEmngU'),('harpa',5,'Eu Te Louvo','Harpa Cristã 10','uZEb5aGTt30'),('harpa',6,'Ao Estrugir a Trombeta','Harpa Cristã 469','Y8wdIxsxJx8'),('harpa',7,'No Céu Não Entra Pecado','Harpa Cristã 422','mO20UJGO8Zc'),
('classicos',1,'O Escudo','Voz da Verdade','7C89WXRdbNU'),('classicos',2,'Te Louvarei','Toque no Altar','BVf3j9g15Ns'),('classicos',3,'Meu Barquinho','Giselli Cristina','C_K1am2wlxw'),('classicos',4,'Pensando Bem','J. Neto','xU366f8_YCA'),('classicos',5,'Tens','Ozéias de Paula','lQ0G4wP1t1k'),('classicos',6,'Nenhuma Condenação Há','Armando Filho','t-VgU87J2ak')
) v(e,o,t,a,y);

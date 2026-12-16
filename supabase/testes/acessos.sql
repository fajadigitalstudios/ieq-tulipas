-- =====================================================================
-- Teste dos acessos (o caso do José). NÃO GRAVA NADA:
-- tudo roda dentro de um bloco que termina com um erro proposital,
-- e o banco desfaz todas as mudanças. O relatório vem na mensagem do erro.
--
-- Como rodar: cole tudo no SQL Editor do Supabase (ou rode pelo MCP).
-- Esperado: "RELATÓRIO DO TESTE" com todas as linhas OK.
-- =====================================================================

-- Age como uma pessoa logada (igual ao site faz)
create function pg_temp.como(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'none', true);
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- Tenta um comando: true se deu certo, false se o banco barrou
create function pg_temp.tenta(p_sql text) returns boolean language plpgsql as $$
begin
  execute p_sql;
  return true;
exception when others then
  return false;
end $$;

-- Quantas linhas um comando mexeu (0 = barrado em silêncio pelas regras)
create function pg_temp.linhas(p_sql text) returns int language plpgsql as $$
declare n int;
begin
  execute p_sql;
  get diagnostics n = row_count;
  return n;
exception when others then
  return -1;
end $$;

do $teste$
declare
  adm  uuid := gen_random_uuid();
  jose uuid := gen_random_uuid();
  g    uuid := gen_random_uuid();
  doc  uuid := gen_random_uuid();
  r    text[] := '{}';
  hist int;
  antes text;
begin
  antes := (select count(*) from public.papeis_usuarios)::text || ' acessos, '
        || (select count(*) from public.grupo_membros where funcao = 'lider')::text || ' líderes';

  -- ---------- Preparação (contas e grupo de mentira, só dentro do teste)
  insert into auth.users (id, email, aud, role, raw_user_meta_data)
  values (adm,  'teste-admin@exemplo.invalid', 'authenticated', 'authenticated', '{"name":"Admin Teste"}'),
         (jose, 'teste-jose@exemplo.invalid',  'authenticated', 'authenticated', '{"name":"José Teste"}');
  insert into public.papeis_usuarios (user_id, papel) values (adm, 'admin');
  insert into public.grupos (id, slug, nome, tipo, status) values (g, 'teste-homens-' || left(g::text, 8), 'Homens (teste)', 'ministerio', 'publicado');

  -- ---------- 1. José é só membro
  perform pg_temp.como(jose);
  r := r || format('%s 1a. Membro guarda o próprio devocional', case when pg_temp.tenta(format(
        $$insert into public.documentos (id, user_id, tipo, titulo) values (%L, %L, 'devocional', 'Meu devocional')$$, doc, jose)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 1b. Membro NÃO é secretaria', case when not public.tem_papel('secretaria') then 'OK' else 'FALHOU' end);
  r := r || format('%s 1c. Membro NÃO cria evento da igreja', case when not pg_temp.tenta(
        $$insert into public.eventos (slug, titulo, inicio) values ('teste-ev-1', 'Culto teste', now())$$) then 'OK' else 'FALHOU' end);
  r := r || format('%s 1d. Membro NÃO edita o grupo Homens', case when pg_temp.linhas(format(
        $$update public.grupos set proposito = 'mexi' where id = %L$$, g)) <= 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 1e. Membro NÃO consegue se dar acesso de admin', case when not pg_temp.tenta(format(
        $$select public.definir_papel(%L, 'admin', true)$$, jose)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 1f. Membro NÃO consegue se dar acesso escrevendo direto na tabela', case when not pg_temp.tenta(format(
        $$insert into public.papeis_usuarios (user_id, papel) values (%L, 'secretaria')$$, jose)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 1g. Membro NÃO se nomeia líder', case when not pg_temp.tenta(format(
        $$select public.definir_lider(%L, %L, true)$$, jose, g)) then 'OK' else 'FALHOU' end);

  -- ---------- 2. Pastor (admin) nomeia José líder de Homens
  perform pg_temp.como(adm);
  perform public.definir_lider(jose, g, true);
  perform pg_temp.como(jose);
  r := r || format('%s 2a. Líder edita o grupo Homens', case when pg_temp.linhas(format(
        $$update public.grupos set proposito = 'Homens de oração' where id = %L$$, g)) = 1 then 'OK' else 'FALHOU' end);
  r := r || format('%s 2b. Líder cria evento do grupo Homens', case when pg_temp.tenta(format(
        $$insert into public.eventos (slug, titulo, inicio, grupo_id) values ('teste-ev-homens', 'Café dos homens', now(), %L)$$, g)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 2c. Líder NÃO cria evento geral da igreja', case when not pg_temp.tenta(
        $$insert into public.eventos (slug, titulo, inicio) values ('teste-ev-2', 'Culto teste', now())$$) then 'OK' else 'FALHOU' end);
  r := r || format('%s 2d. Líder continua com o devocional de membro', case when (select count(*) from public.documentos where id = doc) = 1 then 'OK' else 'FALHOU' end);

  -- ---------- 3. José vira também secretário
  perform pg_temp.como(adm);
  perform public.definir_papel(jose, 'secretaria', true);
  perform pg_temp.como(jose);
  r := r || format('%s 3a. Secretário cria evento geral da igreja', case when pg_temp.tenta(
        $$insert into public.eventos (slug, titulo, inicio) values ('teste-ev-3', 'Culto de domingo', now())$$) then 'OK' else 'FALHOU' end);
  r := r || format('%s 3b. Continua líder de Homens ao mesmo tempo', case when public.e_lider_do_grupo(g) then 'OK' else 'FALHOU' end);
  r := r || format('%s 3c. Secretário NÃO vira admin por isso', case when not public.tem_papel('admin') then 'OK' else 'FALHOU' end);

  -- ---------- 4. José sai de secretário
  perform pg_temp.como(adm);
  perform public.definir_papel(jose, 'secretaria', false);
  perform pg_temp.como(jose);
  r := r || format('%s 4a. Sem secretaria: NÃO cria mais evento geral', case when not pg_temp.tenta(
        $$insert into public.eventos (slug, titulo, inicio) values ('teste-ev-4', 'Culto teste', now())$$) then 'OK' else 'FALHOU' end);
  r := r || format('%s 4b. Sem secretaria: NÃO mexe no evento geral que tinha criado', case when pg_temp.linhas(
        $$update public.eventos set titulo = 'mexi' where slug = 'teste-ev-3'$$) <= 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 4c. Continua líder de Homens', case when public.e_lider_do_grupo(g) then 'OK' else 'FALHOU' end);
  r := r || format('%s 4d. Continua mexendo no evento de Homens', case when pg_temp.linhas(
        $$update public.eventos set titulo = 'Café dos homens (sábado)' where slug = 'teste-ev-homens'$$) = 1 then 'OK' else 'FALHOU' end);
  r := r || format('%s 4e. Devocional de membro intacto', case when (select titulo from public.documentos where id = doc) = 'Meu devocional' then 'OK' else 'FALHOU' end);

  -- ---------- 5. José sai da liderança e volta a ser só membro
  perform pg_temp.como(adm);
  perform public.definir_lider(jose, g, false);
  perform pg_temp.como(jose);
  r := r || format('%s 5a. Não é mais líder', case when not public.e_lider_do_grupo(g) then 'OK' else 'FALHOU' end);
  r := r || format('%s 5b. NÃO edita mais o grupo', case when pg_temp.linhas(format(
        $$update public.grupos set proposito = 'mexi' where id = %L$$, g)) <= 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 5c. NÃO mexe mais no evento de Homens', case when pg_temp.linhas(
        $$update public.eventos set titulo = 'mexi' where slug = 'teste-ev-homens'$$) <= 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 5d. Continua no grupo como integrante', case when exists (select 1 from public.grupo_membros
        where grupo_id = g and user_id = jose and funcao = 'integrante' and status = 'ativo') then 'OK' else 'FALHOU' end);
  r := r || format('%s 5e. Devocional de membro intacto e editável', case when pg_temp.linhas(format(
        $$update public.documentos set titulo = 'Meu devocional (editado)' where id = %L$$, doc)) = 1 then 'OK' else 'FALHOU' end);
  r := r || format('%s 5f. Não sobrou nenhum acesso extra', case when not public.e_equipe() then 'OK' else 'FALHOU' end);

  -- ---------- 6. Põe e tira de novo (vai e volta)
  perform pg_temp.como(adm);
  perform public.definir_papel(jose, 'secretaria', true);
  perform public.definir_papel(jose, 'secretaria', true); -- dar duas vezes não duplica
  r := r || format('%s 6a. Dar o mesmo acesso duas vezes não duplica', case when (select count(*) from public.papeis_usuarios where user_id = jose) = 1 then 'OK' else 'FALHOU' end);
  perform public.definir_papel(jose, 'secretaria', false);
  r := r || format('%s 6b. Tirou de novo: zero acessos extras', case when (select count(*) from public.papeis_usuarios where user_id = jose) = 0 then 'OK' else 'FALHOU' end);

  -- ---------- 7. Proteções do super admin
  r := r || format('%s 7a. Admin NÃO tira o próprio acesso de admin', case when not pg_temp.tenta(format(
        $$select public.definir_papel(%L, 'admin', false)$$, adm)) then 'OK' else 'FALHOU' end);

  -- ---------- 8. Histórico
  select count(*) into hist from public.historico_acessos(jose);
  r := r || format('%s 8a. Histórico do José tem as 7 mudanças (tem %s)', case when hist = 7 then 'OK' else 'FALHOU' end, hist);
  perform pg_temp.como(jose);
  select count(*) into hist from public.historico_acessos(jose);
  r := r || format('%s 8b. José NÃO vê o histórico de acessos', case when hist = 0 then 'OK' else 'FALHOU' end);

  perform set_config('role', 'none', true);
  raise exception E'RELATÓRIO DO TESTE (antes: %; tudo será desfeito)\n%\nTOTAL: % OK de %',
    antes, array_to_string(r, E'\n'),
    (select count(*) from unnest(r) x where x like 'OK%'), cardinality(r);
end $teste$;

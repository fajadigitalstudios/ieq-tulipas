-- Teste das regras dos grupos: conteúdo da página do grupo, escola na Faculdade
-- e mostrar/esconder. Roda dentro de uma transação e se desfaz sozinho no final
-- (o "erro" no fim é o relatório). Rode no SQL Editor do Supabase.
-- Usa os grupos 'gm-homens' e 'louvor', que precisam existir.

create function pg_temp.como(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'none', true);
  if p_uid is null then
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    perform set_config('role', 'anon', true);
  else
    perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);
  end if;
end $$;
create function pg_temp.tenta(p_sql text) returns boolean language plpgsql as $$
begin execute p_sql; return true; exception when others then return false; end $$;
create function pg_temp.linhas(p_sql text) returns int language plpgsql as $$
declare n int; begin execute p_sql; get diagnostics n = row_count; return n; exception when others then return -1; end $$;

do $teste$
declare
  adm uuid := gen_random_uuid(); jose uuid := gen_random_uuid(); maria uuid := gen_random_uuid();
  ga uuid; gb uuid; ea uuid; eb uuid; curso uuid := gen_random_uuid(); modulo uuid := gen_random_uuid();
  r text[] := '{}'; n int;
begin
  select id into ga from public.grupos where slug = 'gm-homens';
  select id into gb from public.grupos where slug = 'louvor';
  select id into ea from public.trilhas where grupo_id = ga and categoria = 'grupos';
  select id into eb from public.trilhas where grupo_id = gb and categoria = 'grupos';
  insert into auth.users (id, email, aud, role) values
    (adm, 'teste-adm2@exemplo.invalid', 'authenticated', 'authenticated'),
    (jose, 'teste-jose2@exemplo.invalid', 'authenticated', 'authenticated'),
    (maria, 'teste-maria2@exemplo.invalid', 'authenticated', 'authenticated');
  insert into public.papeis_usuarios (user_id, papel) values (adm, 'admin');
  perform pg_temp.como(adm);
  perform public.definir_lider(jose, ga, true);

  perform pg_temp.como(jose);
  r := r || format('%s 1. Líder põe vídeo no próprio grupo', case when pg_temp.tenta(format($$insert into public.grupo_midias (grupo_id, tipo, titulo, url) values (%L, 'youtube', 'Teste', 'dQw4w9WgXcQ')$$, ga)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 2. Líder NÃO põe nada em outro grupo', case when not pg_temp.tenta(format($$insert into public.grupo_midias (grupo_id, tipo, titulo) values (%L, 'devocional', 'x')$$, gb)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 3. Líder cria curso na escola do grupo', case when pg_temp.tenta(format($$insert into public.cursos (id, slug, titulo, trilha_id, status) values (%L, 'teste-curso-homens', 'Curso teste', %L, 'publicado')$$, curso, ea)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 4. Líder NÃO cria curso na escola de outro grupo', case when not pg_temp.tenta(format($$insert into public.cursos (slug, titulo, trilha_id) values ('teste-curso-louvor', 'x', %L)$$, eb)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 5. Líder NÃO põe curso em destaque na página inicial', case when not pg_temp.tenta(format($$update public.cursos set destaque_home = true where id = %L$$, curso)) or (select not destaque_home from public.cursos where id = curso) then 'OK' else 'FALHOU' end);
  r := r || format('%s 6. Líder cria módulo e aula no curso dele', case when pg_temp.tenta(format($$insert into public.modulos (id, curso_id, titulo) values (%L, %L, 'Módulo 1')$$, modulo, curso))
        and pg_temp.tenta(format($$insert into public.aulas (modulo_id, curso_id, slug, titulo) values (%L, %L, 'aula-1', 'Aula 1')$$, modulo, curso)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 7. Líder NÃO mexe em curso que não é da escola dele', case when pg_temp.linhas($$update public.cursos set titulo = 'mexi' where trilha_id is distinct from (select id from public.trilhas where slug = 'escola-gm-homens')$$) <= 0 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(maria);
  r := r || format('%s 8. Membro comum NÃO põe nada no grupo', case when not pg_temp.tenta(format($$insert into public.grupo_midias (grupo_id, tipo, titulo) values (%L, 'devocional', 'x')$$, ga)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 9. Membro comum NÃO cria curso', case when not pg_temp.tenta(format($$insert into public.cursos (slug, titulo, trilha_id) values ('teste-curso-m', 'x', %L)$$, ea)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 10. Membro faz matrícula no curso do grupo', case when pg_temp.tenta(format($$insert into public.matriculas (curso_id) values (%L)$$, curso)) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(null);
  select count(*) into n from public.grupo_midias where grupo_id = ga;
  r := r || format('%s 11. Visitante vê o vídeo do grupo visível', case when n = 1 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(adm);
  update public.grupos set status = 'rascunho' where id = ga;
  perform pg_temp.como(null);
  select count(*) into n from public.grupos where id = ga;
  r := r || format('%s 12. Grupo escondido some do site', case when n = 0 then 'OK' else 'FALHOU' end);
  select count(*) into n from public.grupo_midias where grupo_id = ga;
  r := r || format('%s 13. Conteúdo do grupo escondido também some', case when n = 0 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(adm);
  perform public.definir_lider(jose, ga, false);
  perform pg_temp.como(jose);
  r := r || format('%s 14. Ex-líder NÃO põe mais nada no grupo', case when not pg_temp.tenta(format($$insert into public.grupo_midias (grupo_id, tipo, titulo) values (%L, 'devocional', 'x')$$, ga)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 15. Ex-líder NÃO mexe mais no curso', case when pg_temp.linhas(format($$update public.cursos set titulo = 'mexi' where id = %L$$, curso)) <= 0 then 'OK' else 'FALHOU' end);

  perform set_config('role', 'none', true);
  raise exception E'RELATÓRIO\n%\nTOTAL: % OK de %', array_to_string(r, E'\n'), (select count(*) from unnest(r) x where x like 'OK%'), cardinality(r);
end $teste$;

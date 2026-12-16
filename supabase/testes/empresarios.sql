-- Teste do guia de empresários: aprovação e selo "Faz parte da comunidade".
-- Roda dentro de uma transação e se desfaz sozinho no final (o "erro" no fim
-- é o relatório). Rode no SQL Editor do Supabase.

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
  adm uuid := gen_random_uuid(); sec uuid := gen_random_uuid(); ana uuid := gen_random_uuid(); beto uuid := gen_random_uuid();
  e1 uuid := gen_random_uuid(); r text[] := '{}'; n int; st text; selo boolean;
begin
  insert into auth.users (id, email, aud, role) values
    (adm, 'teste-adm4@exemplo.invalid', 'authenticated', 'authenticated'),
    (sec, 'teste-sec4@exemplo.invalid', 'authenticated', 'authenticated'),
    (ana, 'teste-ana4@exemplo.invalid', 'authenticated', 'authenticated'),
    (beto, 'teste-beto4@exemplo.invalid', 'authenticated', 'authenticated');
  insert into public.papeis_usuarios (user_id, papel) values (adm, 'admin');
  perform pg_temp.como(adm);
  perform public.definir_papel(sec, 'secretaria', true);

  perform pg_temp.como(ana);
  r := r || format('%s 1. Pessoa cadastra o negócio', case when pg_temp.tenta(format($$insert into public.empresas (id, nome, ramo, autorizo, status, selo_comunidade, destaque) values (%L, 'Bolos da Ana', 'alimentacao', true, 'publicado', true, true)$$, e1)) then 'OK' else 'FALHOU' end);
  select status, selo_comunidade into st, selo from public.empresas where id = e1;
  r := r || format('%s 2. ...mas não se publica nem se dá o selo sozinha', case when st = 'pendente' and not selo then 'OK' else 'FALHOU' end);
  r := r || format('%s 3. Sem autorização não cadastra', case when not pg_temp.tenta($$insert into public.empresas (nome, ramo, autorizo) values ('Sem ok', 'outro', false)$$) then 'OK' else 'FALHOU' end);
  r := r || format('%s 4. WhatsApp inválido é barrado', case when not pg_temp.tenta($$insert into public.empresas (nome, ramo, autorizo, whatsapp) values ('Zap', 'outro', true, 'abc')$$) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(null);
  select count(*) into n from public.empresas where id = e1;
  r := r || format('%s 5. Visitante NÃO vê o cadastro pendente', case when n = 0 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(beto);
  r := r || format('%s 6. Outra pessoa NÃO edita o negócio da Ana', case when pg_temp.linhas(format($$update public.empresas set nome = 'Roubado' where id = %L$$, e1)) <= 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 7. Outra pessoa NÃO apaga o negócio da Ana', case when pg_temp.linhas(format($$delete from public.empresas where id = %L$$, e1)) <= 0 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(sec);
  update public.empresas set status = 'publicado' where id = e1;
  update public.empresas set selo_comunidade = true where id = e1;
  perform pg_temp.como(null);
  select count(*) into n from public.empresas where id = e1 and selo_comunidade;
  r := r || format('%s 8. Administração aprova e dá o selo; visitante vê com selo', case when n = 1 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(ana);
  perform pg_temp.linhas(format($$update public.empresas set selo_comunidade = false, destaque = true where id = %L$$, e1));
  select selo_comunidade into selo from public.empresas where id = e1;
  r := r || format('%s 9. Dona NÃO mexe no selo nem no destaque', case when selo and not (select destaque from public.empresas where id = e1) then 'OK' else 'FALHOU' end);
  update public.empresas set descricao = 'Agora com tortas' where id = e1;
  select status into st from public.empresas where id = e1;
  r := r || format('%s 10. Se a dona muda o texto, volta para aprovação', case when st = 'pendente' then 'OK' else 'FALHOU' end);
  update public.empresas set status = 'oculto' where id = e1;
  select status into st from public.empresas where id = e1;
  r := r || format('%s 11. Dona consegue esconder o próprio anúncio', case when st = 'oculto' then 'OK' else 'FALHOU' end);
  insert into public.empresas (nome, ramo, autorizo) values ('Dois', 'outro', true), ('Tres', 'outro', true);
  r := r || format('%s 12. Limite de 3 negócios por pessoa', case when not pg_temp.tenta($$insert into public.empresas (nome, ramo, autorizo) values ('Quatro', 'outro', true)$$) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(adm);
  select count(*) into n from public.auditoria where entidade = 'empresas' and entidade_id = e1::text;
  r := r || format('%s 13. Selo e aprovação ficam no Histórico', case when n >= 2 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(beto);
  r := r || format('%s 14. Pessoa comum NÃO envia logo na pasta de outra', case when not pg_temp.tenta(format($$insert into storage.objects (bucket_id, name, owner) values ('publico', 'empresas/%s/x.jpg', %L)$$, ana, beto)) then 'OK' else 'FALHOU' end);

  perform set_config('role', 'none', true);
  raise exception E'RELATÓRIO\n%\nTOTAL: % OK de %', array_to_string(r, E'\n'), (select count(*) from unnest(r) x where x like 'OK%'), cardinality(r);
end $teste$;

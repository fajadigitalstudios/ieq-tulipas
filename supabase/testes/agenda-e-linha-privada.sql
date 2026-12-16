-- Teste: agenda da secretaria vai para aprovação do super admin, e a linha
-- privada é confidencial. Roda dentro de uma transação e se desfaz sozinho no
-- final (o "erro" no fim é o relatório). Rode no SQL Editor do Supabase.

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
  ev uuid := gen_random_uuid(); ev2 uuid := gen_random_uuid(); c_msg uuid := gen_random_uuid(); c_ajuda uuid := gen_random_uuid();
  r text[] := '{}'; n int; st text; ag boolean;
begin
  insert into auth.users (id, email, aud, role) values
    (adm, 'teste-adm3@exemplo.invalid', 'authenticated', 'authenticated'),
    (sec, 'teste-sec3@exemplo.invalid', 'authenticated', 'authenticated'),
    (ana, 'teste-ana3@exemplo.invalid', 'authenticated', 'authenticated'),
    (beto, 'teste-beto3@exemplo.invalid', 'authenticated', 'authenticated');
  insert into public.papeis_usuarios (user_id, papel) values (adm, 'admin');
  perform pg_temp.como(adm);
  perform public.definir_papel(sec, 'secretaria', true);

  -- Agenda
  perform pg_temp.como(sec);
  r := r || format('%s 1. Secretaria marca um evento', case when pg_temp.tenta(format($$insert into public.eventos (id, slug, titulo, tipo, inicio, status) values (%L, 'teste-ev-sec', 'Culto teste', 'culto', '2027-03-07 19:30-03', 'publicado')$$, ev)) then 'OK' else 'FALHOU' end);
  select status::text, aguardando_aprovacao into st, ag from public.eventos where id = ev;
  r := r || format('%s 2. ...mas ele NÃO vai direto pro site (fica esperando aprovação)', case when st = 'rascunho' and ag then 'OK' else 'FALHOU' end);
  perform pg_temp.como(null);
  select count(*) into n from public.eventos where id = ev;
  r := r || format('%s 3. Visitante NÃO vê o evento pendente', case when n = 0 then 'OK' else 'FALHOU' end);
  perform pg_temp.como(sec);
  r := r || format('%s 4. Secretaria NÃO aprova o próprio evento', case when not pg_temp.tenta(format($$select public.aprovar_evento(%L, true)$$, ev)) then 'OK' else 'FALHOU' end);
  perform pg_temp.linhas(format($$update public.eventos set status = 'publicado', aguardando_aprovacao = false where id = %L$$, ev));
  select status::text, aguardando_aprovacao into st, ag from public.eventos where id = ev;
  r := r || format('%s 5. Secretaria NÃO publica editando o evento', case when st = 'rascunho' and ag then 'OK' else 'FALHOU' end);
  perform pg_temp.como(adm);
  perform public.aprovar_evento(ev, true);
  perform pg_temp.como(null);
  select count(*) into n from public.eventos where id = ev;
  r := r || format('%s 6. Super admin aprova e o evento aparece no site', case when n = 1 then 'OK' else 'FALHOU' end);
  perform pg_temp.como(adm);
  insert into public.eventos (id, slug, titulo, tipo, inicio, status) values (ev2, 'teste-ev-adm', 'Evento admin', 'culto', '2027-03-14 19:30-03', 'publicado');
  select status::text, aguardando_aprovacao into st, ag from public.eventos where id = ev2;
  r := r || format('%s 7. Super admin marca direto, sem esperar', case when st = 'publicado' and not ag then 'OK' else 'FALHOU' end);

  -- Linha privada
  perform pg_temp.como(ana);
  r := r || format('%s 8. Pessoa abre uma mensagem', case when pg_temp.tenta(format($$insert into public.conversas (id, tipo, assunto) values (%L, 'mensagem', 'Dúvida')$$, c_msg))
     and pg_temp.tenta(format($$insert into public.conversa_mensagens (conversa_id, texto) values (%L, 'Oi, igreja')$$, c_msg)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 9. Pessoa abre um pedido de ajuda', case when pg_temp.tenta(format($$insert into public.conversas (id, tipo, assunto) values (%L, 'ajuda', 'Preciso de ajuda')$$, c_ajuda))
     and pg_temp.tenta(format($$insert into public.conversa_mensagens (conversa_id, texto) values (%L, 'Texto confidencial')$$, c_ajuda)) then 'OK' else 'FALHOU' end);
  r := r || format('%s 10. Pessoa NÃO responde como se fosse a igreja', case when not pg_temp.tenta(format($$insert into public.conversa_mensagens (conversa_id, texto, da_igreja) values (%L, 'falso', true)$$, c_msg)) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(beto);
  select count(*) into n from public.conversas;
  r := r || format('%s 11. Outra pessoa NÃO vê as conversas da Ana', case when n = 0 then 'OK' else 'FALHOU' end);
  select count(*) into n from public.conversa_mensagens;
  r := r || format('%s 12. Outra pessoa NÃO lê as mensagens da Ana', case when n = 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 13. Outra pessoa NÃO escreve na conversa da Ana', case when not pg_temp.tenta(format($$insert into public.conversa_mensagens (conversa_id, texto) values (%L, 'intruso')$$, c_msg)) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(null);
  select count(*) into n from public.conversas;
  r := r || format('%s 14. Visitante sem conta NÃO vê nada', case when n = 0 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(sec);
  select count(*) into n from public.conversas where id = c_msg;
  r := r || format('%s 15. Secretaria vê a mensagem comum', case when n = 1 then 'OK' else 'FALHOU' end);
  select count(*) into n from public.conversas where id = c_ajuda;
  r := r || format('%s 16. Secretaria NÃO vê o pedido de ajuda (só pastores)', case when n = 0 then 'OK' else 'FALHOU' end);
  select count(*) into n from public.conversa_mensagens where conversa_id = c_ajuda;
  r := r || format('%s 17. Secretaria NÃO lê o texto do pedido de ajuda', case when n = 0 then 'OK' else 'FALHOU' end);
  r := r || format('%s 18. Secretaria responde a mensagem comum', case when pg_temp.tenta(format($$insert into public.conversa_mensagens (conversa_id, texto, da_igreja) values (%L, 'Olá!', true)$$, c_msg)) then 'OK' else 'FALHOU' end);

  perform pg_temp.como(adm);
  select count(*) into n from public.conversa_mensagens where conversa_id = c_ajuda;
  r := r || format('%s 19. Super admin (pastor) lê o pedido de ajuda', case when n = 1 then 'OK' else 'FALHOU' end);

  perform pg_temp.como(ana);
  select status, nova_para_pessoa into st, n from (select status, case when nova_para_pessoa then 1 else 0 end as nova_para_pessoa from public.conversas where id = c_msg) x;
  r := r || format('%s 20. Ana vê que a igreja respondeu', case when st = 'respondida' and n = 1 then 'OK' else 'FALHOU' end);
  r := r || format('%s 21. Ana NÃO muda o estado da conversa sozinha', case when pg_temp.linhas(format($$update public.conversas set status = 'encerrada' where id = %L$$, c_msg)) <= 0 then 'OK' else 'FALHOU' end);

  perform set_config('role', 'none', true);
  raise exception E'RELATÓRIO\n%\nTOTAL: % OK de %', array_to_string(r, E'\n'), (select count(*) from unnest(r) x where x like 'OK%'), cardinality(r);
end $teste$;

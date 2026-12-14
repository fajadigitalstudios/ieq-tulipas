-- =====================================================================
-- IEQ Tulipas — 0005 painel administrativo
-- Histórico automático de alterações, leitura completa para a equipe
-- e busca de pessoas para o admin conceder papéis.
-- =====================================================================

-- Histórico: toda alteração feita por uma pessoa logada vira uma linha em auditoria
create function public.auditar_conteudo()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_id text;
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;
  v_id := coalesce(
    (to_jsonb(coalesce(new, old)) ->> 'id'),
    (to_jsonb(coalesce(new, old)) ->> 'chave'),
    (to_jsonb(coalesce(new, old)) ->> 'slug'),
    (to_jsonb(coalesce(new, old)) ->> 'sigla'));
  insert into public.auditoria (ator, acao, entidade, entidade_id, detalhes)
  values (auth.uid(), lower(tg_op), tg_table_name, v_id,
          case when tg_op = 'DELETE' then jsonb_build_object('antes', to_jsonb(old)) else null end);
  return coalesce(new, old);
end $$;
revoke execute on function public.auditar_conteudo() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'configuracoes', 'paginas', 'pastores', 'historia_niveis', 'historia_marcos', 'grupos', 'grupo_lideres',
    'eventos', 'series', 'pregacoes', 'pregacao_referencias', 'pregacao_perguntas', 'playlists', 'playlist_itens',
    'trilhas', 'cursos', 'modulos', 'aulas', 'turmas', 'quizzes', 'quiz_perguntas', 'planos_leitura', 'plano_dias',
    'kids_conteudos', 'biblia_versoes'
  ] loop
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.auditar_conteudo()', t || '_auditoria', t);
  end loop;
end $$;

-- Versões da Bíblia: só admin ativa ou muda licença
create policy "versoes: admin escreve" on public.biblia_versoes for all to authenticated
  using (public.tem_papel('admin')) with check (public.tem_papel('admin'));

-- Perguntas do quiz completas (com a resposta certa) para quem edita
create function public.quiz_perguntas_equipe(p_quiz uuid)
returns setof public.quiz_perguntas
language sql stable security definer set search_path = '' as $$
  select * from public.quiz_perguntas
  where quiz_id = p_quiz and (public.tem_papel('editor') or public.tem_papel('instrutor'))
  order by ordem;
$$;
revoke execute on function public.quiz_perguntas_equipe(uuid) from public, anon;
grant execute on function public.quiz_perguntas_equipe(uuid) to authenticated;

-- Admin procura pessoas por nome ou e-mail para conceder papéis
create function public.buscar_pessoas(p_busca text)
returns table (id uuid, nome text, apelido text, email text, papeis public.papel[], criado_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nome, p.apelido, u.email::text,
         coalesce(array_agg(pu.papel) filter (where pu.papel is not null), '{}'),
         p.criado_em
  from public.perfis p
  join auth.users u on u.id = p.id
  left join public.papeis_usuarios pu on pu.user_id = p.id
  where public.tem_papel('admin')
    and (coalesce(p_busca, '') = '' or p.nome ilike '%' || p_busca || '%' or u.email ilike '%' || p_busca || '%')
  group by p.id, u.email
  order by p.criado_em desc
  limit 50;
$$;
revoke execute on function public.buscar_pessoas(text) from public, anon;
grant execute on function public.buscar_pessoas(text) to authenticated;

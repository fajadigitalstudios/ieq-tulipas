-- =====================================================================
-- IEQ Tulipas — 0004 permissões das funções
-- O Postgres concede EXECUTE a PUBLIC por padrão; aqui fechamos.
--
-- Mantidas abertas de propósito (usadas dentro das políticas de RLS e
-- só respondem sobre a própria pessoa que chama):
--   tem_papel, e_equipe, e_lider_do_grupo, e_membro_do_grupo,
--   e_instrutor_da_turma, matriculado, na_sala, visivel
-- Abertas a visitantes por desenho: conteudo_aula, corrigir_quiz, ranking
-- =====================================================================

-- Funções de gatilho: ninguém chama pela API
revoke execute on function public.criar_perfil() from public, anon, authenticated;
revoke execute on function public.preparar_envio_moderado() from public, anon, authenticated;
revoke execute on function public.contar_oramos() from public, anon, authenticated;
revoke execute on function public.tocar_atualizado_em() from public, anon, authenticated;

-- Interna: só outras funções usam
revoke execute on function public.registrar_auditoria(text, text, text, jsonb) from public, anon, authenticated;

-- Só para quem está logado (cada uma ainda valida o papel por dentro)
do $$
declare f text;
begin
  foreach f in array array[
    'public.cancelar_inscricao(uuid)',
    'public.definir_papel(uuid, public.papel, boolean)',
    'public.entrar_na_sala(text, text)',
    'public.fila_moderacao()',
    'public.inscrever(uuid, uuid, text)',
    'public.moderar(text, uuid, public.status_moderacao, text)',
    'public.pedir_retirada_testemunho(uuid)',
    'public.registrar_pontuacao(text, integer, boolean)',
    'public.responder_game_show(uuid, smallint)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

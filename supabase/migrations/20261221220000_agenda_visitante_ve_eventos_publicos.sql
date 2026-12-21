-- A regra de leitura dos eventos chama esta função; sem a permissão, o visitante sem login recebia erro e a agenda ficava vazia.
-- Sem login não há auth.uid(), então ela sempre responde "não": eventos internos e de grupos continuam escondidos.
grant execute on function public.pode_ver_evento_do_grupo(uuid[], uuid) to anon;

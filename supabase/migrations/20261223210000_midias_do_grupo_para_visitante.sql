-- Visitante sem login recebia erro ao ler grupo_midias: a regra de leitura chama esta função, que para ele devolve falso.
grant execute on function public.e_colaborador_do_grupo(uuid) to anon;

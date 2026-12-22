-- Estas funções só servem para quem entrou na conta: quem não entrou nem consegue mais chamá-las.
-- (Por dentro elas já recusavam; agora a porta também fica fechada.)
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('alternar_oracao', 'emitir_certificado', 'salvar_posicao', 'gs_criar', 'gs_mudar', 'gs_painel', 'gs_perguntar', 'gs_revelar', 'gs_e_anfitriao')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Linha do tempo dos acessos de uma pessoa (quem deu ou tirou, e quando). Só super admin vê.
create or replace function public.historico_acessos(p_alvo uuid)
returns table(criado_em timestamptz, acao text, papel text, grupo text, por text)
language sql stable security definer set search_path = '' as $$
  select a.criado_em, a.acao, a.detalhes->>'papel',
         (select g.nome from public.grupos g where g.id::text = a.detalhes->>'grupo'),
         coalesce((select coalesce(nullif(p.apelido, ''), p.nome) from public.perfis p where p.id = a.ator), 'sistema')
  from public.auditoria a
  where public.tem_papel('admin')
    and a.entidade_id = p_alvo::text
    and a.acao in ('conceder_papel', 'retirar_papel', 'nomear_lider', 'retirar_lider')
  order by a.criado_em desc
  limit 50;
$$;
revoke execute on function public.historico_acessos(uuid) from public, anon;
grant execute on function public.historico_acessos(uuid) to authenticated;

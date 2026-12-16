-- Mensagem de boas-vindas: aparece uma vez, no primeiro acesso depois do cadastro.
alter table public.perfis add column if not exists boas_vindas_em timestamptz;

-- Quem já tinha conta antes desta mudança não vê a janela.
update public.perfis set boas_vindas_em = now() where boas_vindas_em is null;

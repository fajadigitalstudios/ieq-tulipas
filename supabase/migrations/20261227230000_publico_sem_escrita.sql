-- Quem não entrou nunca escreve direto em tabela: a regra de acesso (RLS) já barrava, aqui sai também a permissão.
-- Contagem de visitas, recordes e Game Show passam por funções próprias e continuam iguais.
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from authenticated;

-- Biblioteca de 45 planos: progresso na mesma tabela (prefixo "b:"), planos de até 366 dias
alter table public.plano_tema_lido drop constraint if exists plano_tema_lido_dia_check;
alter table public.plano_tema_lido add constraint plano_tema_lido_dia_check check (dia between 1 and 366);

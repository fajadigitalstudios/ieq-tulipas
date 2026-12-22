-- Com 1.000 pessoas e 30 mil provas feitas, abrir as próprias provas varria a tabela inteira.
create index if not exists quiz_tentativas_user_quiz_idx on public.quiz_tentativas (user_id, quiz_id);

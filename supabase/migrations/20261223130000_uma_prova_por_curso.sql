-- A página do curso lê uma prova só: duas no mesmo curso esconderiam as duas.
create unique index if not exists quizzes_um_por_curso on public.quizzes (curso_id) where curso_id is not null;

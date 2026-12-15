-- =====================================================================
-- Cursos montados com playlists do YouTube: crédito do canal,
-- posição do vídeo, prova final por curso e certificado verificável.
-- (As aulas e provas foram cadastradas direto no banco; ver painel.)
-- =====================================================================
alter table public.cursos add column if not exists fonte_nome text, add column if not exists fonte_url text, add column if not exists playlist_url text, add column if not exists nota_minima int not null default 70;
alter table public.cursos drop constraint if exists cursos_categoria_comunidade_check;
alter table public.cursos add constraint cursos_categoria_comunidade_check check (categoria_comunidade in ('ingles','frances','idiomas','informatica','inclusao_digital','photoshop','criatividade','trabalho','cidadania','vida_pratica','saude','financas'));

alter table public.quizzes add column if not exists curso_id uuid references public.cursos (id) on delete cascade;
create index if not exists quizzes_curso_idx on public.quizzes (curso_id);

create table if not exists public.certificados (
  id          uuid primary key default gen_random_uuid(),
  codigo      text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  user_id     uuid not null references auth.users (id) on delete cascade,
  curso_id    uuid not null references public.cursos (id) on delete cascade,
  nome        text not null,
  nota        int not null,
  emitido_em  timestamptz not null default now(),
  unique (user_id, curso_id)
);
alter table public.certificados enable row level security;
create policy "certificados: dono ou equipe" on public.certificados for select to authenticated using (user_id = (select auth.uid()) or public.e_equipe());

create or replace function public.verificar_certificado(p_codigo text)
returns table (codigo text, nome text, curso text, carga_horaria_min int, fonte_nome text, nota int, emitido_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select ce.codigo, ce.nome, c.titulo, c.carga_horaria_min, c.fonte_nome, ce.nota, ce.emitido_em
  from public.certificados ce join public.cursos c on c.id = ce.curso_id where ce.codigo = upper(p_codigo);
$$;

create or replace function public.emitir_certificado(p_curso uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_total int; v_feitas int; v_nota int; v_min int; v_nome text; v_codigo text;
begin
  if v_user is null then raise exception 'Entre na sua conta'; end if;
  select codigo into v_codigo from public.certificados where user_id = v_user and curso_id = p_curso;
  if v_codigo is not null then return v_codigo; end if;
  select count(*) into v_total from public.aulas where curso_id = p_curso;
  select count(*) into v_feitas from public.progresso_aulas where curso_id = p_curso and user_id = v_user and concluida;
  if v_total = 0 or v_feitas < v_total then raise exception 'Conclua todas as aulas primeiro'; end if;
  select nota_minima into v_min from public.cursos where id = p_curso;
  select max(round(100.0 * t.acertos / nullif(t.total, 0)))::int into v_nota
    from public.quiz_tentativas t join public.quizzes q on q.id = t.quiz_id
    where q.curso_id = p_curso and t.user_id = v_user;
  if v_nota is null or v_nota < v_min then raise exception 'Faça a prova e atinja a nota mínima'; end if;
  select coalesce(nullif(trim(nome), ''), 'Aluno(a)') into v_nome from public.perfis where id = v_user;
  insert into public.certificados (user_id, curso_id, nome, nota) values (v_user, p_curso, coalesce(v_nome, 'Aluno(a)'), v_nota)
    returning codigo into v_codigo;
  update public.matriculas set concluido_em = now() where curso_id = p_curso and user_id = v_user and concluido_em is null;
  return v_codigo;
end $$;
revoke execute on function public.emitir_certificado(uuid) from anon;

create or replace function public.salvar_posicao(p_aula uuid, p_seg int)
returns void language sql security definer set search_path = '' as $$
  insert into public.progresso_aulas (user_id, aula_id, curso_id, posicao_seg)
  select (select auth.uid()), a.id, a.curso_id, greatest(p_seg, 0) from public.aulas a
  where a.id = p_aula and (select auth.uid()) is not null and public.matriculado(a.curso_id)
  on conflict (user_id, aula_id) do update set posicao_seg = excluded.posicao_seg;
$$;
revoke execute on function public.salvar_posicao(uuid, int) from anon;

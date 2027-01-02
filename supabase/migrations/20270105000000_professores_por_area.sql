-- Professor de uma área: cuida das atividades internas e dos cursos só daquela área.
-- O papel geral "instrutor" continua valendo para todas as áreas.

-- Lista própria porque nem toda área é um grupo do site (Inglês, Cidadania, Outros). O super admin cria mais no painel.
create table public.areas_ensino (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique check (length(nome) between 1 and 100),
  grupo_id uuid references public.grupos (id) on delete set null, -- libera os cursos da escola do grupo
  curso_id uuid references public.cursos (id) on delete set null, -- libera as aulas de um curso só
  ordem int not null default 100
);
create index areas_ensino_grupo_idx on public.areas_ensino (grupo_id);
create index areas_ensino_curso_idx on public.areas_ensino (curso_id);
alter table public.areas_ensino enable row level security;
revoke all on public.areas_ensino from anon, authenticated;
grant select, insert, update, delete on public.areas_ensino to authenticated;
create policy "areas_ensino: quem tem conta lê" on public.areas_ensino for select to authenticated using (true);
create policy "areas_ensino: super admin cria" on public.areas_ensino for insert to authenticated with check (public.tem_papel('admin'));
create policy "areas_ensino: super admin altera" on public.areas_ensino for update to authenticated using (public.tem_papel('admin')) with check (public.tem_papel('admin'));
create policy "areas_ensino: super admin apaga" on public.areas_ensino for delete to authenticated using (public.tem_papel('admin'));

insert into public.areas_ensino (ordem, nome, grupo_id, curso_id)
select v.ordem, v.nome, (select g.id from public.grupos g where g.slug = v.grupo),
       (select c.id from public.cursos c join public.trilhas t on t.id = c.trilha_id where t.slug = 'comunidade' and c.titulo like v.curso limit 1)
from (values
  (1, 'Crianças', 'gm-criancas', null), (2, 'Juniores', 'gm-juniores', null), (3, 'Adolescentes', 'gm-adolescentes', null),
  (4, 'Jovens', 'gm-jovens', null), (5, 'Homens', 'gm-homens', null), (6, 'Mulheres', 'mulheres-gmm', null),
  (7, 'CHOMNEQ', 'chomneq', null), (8, 'Escola Bíblica', 'ensino-biblico', null), (9, 'Novo convertido', 'bem-vindos', null),
  (10, 'Batismo', 'batismo', null), (11, 'Células', 'celulas', null), (12, 'Diaconato', 'diaconato', null),
  (13, 'Missões', 'missoes', null), (14, 'Inglês', null, 'Inglês%'), (15, 'Espanhol', null, 'Espanhol%'),
  (16, 'Francês', null, 'Francês%'), (17, 'Cidadania', null, 'Cidadania%'), (18, 'Outros', null, null)
) as v (ordem, nome, grupo, curso);

create table public.professores_area (
  user_id uuid not null references public.perfis (id) on delete cascade,
  area_id uuid not null references public.areas_ensino (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (user_id, area_id)
);
create index professores_area_area_idx on public.professores_area (area_id);
alter table public.professores_area enable row level security;
revoke all on public.professores_area from anon, authenticated;
grant select on public.professores_area to authenticated;
create policy "professores_area: a própria pessoa ou o super admin" on public.professores_area for select to authenticated
  using (user_id = (select auth.uid()) or public.tem_papel('admin'));

-- Único caminho para nomear ou tirar: só super admin, sempre no histórico
create function public.definir_professor_area(p_alvo uuid, p_area uuid, p_conceder boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas super admins podem nomear professores' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.professores_area (user_id, area_id) values (p_alvo, p_area) on conflict do nothing;
  else
    delete from public.professores_area where user_id = p_alvo and area_id = p_area;
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'nomear_professor' else 'retirar_professor' end,
    'professores_area', p_alvo::text, jsonb_build_object('area', (select nome from public.areas_ensino where id = p_area)));
end $$;
revoke execute on function public.definir_professor_area(uuid, uuid, boolean) from public, anon;
grant execute on function public.definir_professor_area(uuid, uuid, boolean) to authenticated;

-- Atividades da área: professor dela, líder do grupo ligado a ela, professor geral ou editor
create function public.ensina_na_area(p_area uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.tem_papel('editor') or public.tem_papel('instrutor')
    or exists (select 1 from public.professores_area where area_id = p_area and user_id = (select auth.uid()))
    or exists (select 1 from public.areas_ensino a where a.id = p_area and a.grupo_id is not null and public.e_lider_do_grupo(a.grupo_id));
$$;
revoke execute on function public.ensina_na_area(uuid) from public, anon;
grant execute on function public.ensina_na_area(uuid) to authenticated;

-- ---------------------------------------------------------- atividades internas
create table public.atividades_area (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references public.areas_ensino (id), -- área com atividades não pode ser apagada
  titulo text not null check (length(titulo) between 1 and 200),
  tipo text not null default 'aula' check (tipo in ('aula', 'atividade', 'brincadeira', 'ensaio', 'outro')),
  passagem text check (length(passagem) <= 200),
  idade text check (length(idade) <= 100),
  materiais text check (length(materiais) <= 3000),
  roteiro text check (length(roteiro) <= 20000),
  arquivo_url text check (arquivo_url ~ '^https://'),
  criado_por uuid references auth.users (id) on delete set null default auth.uid(),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index atividades_area_area_idx on public.atividades_area (area_id, criado_em desc);
create trigger atividades_area_atualizado before update on public.atividades_area
  for each row execute function public.tocar_atualizado_em();
alter table public.atividades_area enable row level security;
revoke all on public.atividades_area from anon, authenticated;
grant select, insert, update, delete on public.atividades_area to authenticated;
create policy "atividades_area: quem ensina ou lidera a área" on public.atividades_area for all to authenticated
  using (public.ensina_na_area(area_id))
  with check (public.ensina_na_area(area_id));

-- ---------------------------------------------------------- cursos da área
-- Cursos, módulos e aulas já seguem esta regra para o líder; o professor da área entra junto.
create or replace function public.e_lider_da_trilha(p_trilha uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.trilhas t where t.id = p_trilha and t.grupo_id is not null
                 and (public.e_lider_do_grupo(t.grupo_id) or exists (select 1 from public.professores_area p join public.areas_ensino a on a.id = p.area_id
                            where a.grupo_id = t.grupo_id and p.user_id = (select auth.uid()))));
$$;

-- Inglês, Espanhol, Francês e Cidadania: módulos e aulas de um curso só
create or replace function public.e_lider_do_curso(p_curso uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cursos c where c.id = p_curso and c.trilha_id is not null and public.e_lider_da_trilha(c.trilha_id))
    or exists (select 1 from public.professores_area p join public.areas_ensino a on a.id = p.area_id
               where a.curso_id = p_curso and p.user_id = (select auth.uid()));
$$;

-- Capas dos cursos e arquivos das atividades
create policy "publico: quem ensina envia arquivos" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (
    ((storage.foldername(name))[1] = 'atividades_area'
      and (public.tem_papel('instrutor') or public.e_lider() or exists (select 1 from public.professores_area where user_id = (select auth.uid()))))
    or ((storage.foldername(name))[1] = 'cursos' and exists (select 1 from public.professores_area where user_id = (select auth.uid())))));

-- ---------------------------------------------------------- material de apoio e histórico
create or replace function public.meus_publicos() returns text[]
language sql stable security definer set search_path = '' as $$
  select array['todos']
    || case when (select auth.uid()) is not null then array['membros'] else '{}'::text[] end
    || array_remove(array[
    case when exists (select 1 from public.papeis_usuarios where user_id = (select auth.uid())) then 'equipe' end,
    case when public.tem_papel('admin') then 'admin' end,
    case when public.tem_papel('secretaria') then 'secretaria' end,
    case when public.tem_papel('instrutor') then 'professor' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'lider' and status = 'ativo') then 'lider' end,
    case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao = 'colaborador' and status = 'ativo') then 'colaborador' end
  ], null) || case when exists (select 1 from public.grupo_membros where user_id = (select auth.uid()) and funcao in ('lider', 'colaborador') and status = 'ativo') then array['equipe'] else '{}'::text[] end
    || case when exists (select 1 from public.professores_area where user_id = (select auth.uid())) then array['equipe', 'professor'] else '{}'::text[] end
    || array(select g.slug from public.grupo_membros gm join public.grupos g on g.id = gm.grupo_id
             where gm.user_id = (select auth.uid()) and gm.status = 'ativo' and g.slug in ('midia', 'recepcao', 'sonoplastia'));
$$;

create or replace function public.historico_acessos(p_alvo uuid)
returns table(criado_em timestamptz, acao text, papel text, grupo text, por text)
language sql stable security definer set search_path = '' as $$
  select a.criado_em, a.acao, a.detalhes->>'papel',
         coalesce((select g.nome from public.grupos g where g.id::text = a.detalhes->>'grupo'), a.detalhes->>'area'),
         coalesce((select coalesce(nullif(p.apelido, ''), p.nome) from public.perfis p where p.id = a.ator), 'sistema')
  from public.auditoria a
  where public.tem_papel('admin')
    and a.entidade_id = p_alvo::text
    and a.acao in ('conceder_papel', 'retirar_papel', 'nomear_lider', 'retirar_lider', 'nomear_vice_lider', 'retirar_vice_lider', 'nomear_professor', 'retirar_professor')
  order by a.criado_em desc
  limit 50;
$$;

-- Escalas dos grupos: líder e vice-líder montam, quem está escalado recebe aviso.
-- Junto: acesso de vice-líder e duas correções em grupo_membros.

-- A regra antiga só aceitava líder e integrante, então nomear colaborador dava erro.
alter table public.grupo_membros drop constraint grupo_membros_funcao_check;
alter table public.grupo_membros add constraint grupo_membros_funcao_check
  check (funcao in ('lider', 'vice_lider', 'colaborador', 'integrante'));

-- A pessoa edita a própria história no grupo, mas não pode se promover; líder e vice só o super admin nomeia.
create function public.proteger_grupo_membros() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if (select auth.uid()) is null or public.tem_papel('admin') then return new; end if;
  if new.funcao in ('lider', 'vice_lider') and (tg_op = 'INSERT' or new.funcao is distinct from old.funcao) then
    raise exception 'Apenas super admins podem nomear líder e vice-líder' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' then
    if (new.grupo_id, new.user_id) is distinct from (old.grupo_id, old.user_id) then
      raise exception 'Não dá para trocar a pessoa ou o grupo' using errcode = '42501';
    end if;
    if not public.tem_papel('editor') and not public.e_lider_do_grupo(old.grupo_id)
      and (new.funcao is distinct from old.funcao or (new.status is distinct from old.status and new.status <> 'saiu')) then
      raise exception 'Peça ao líder do grupo' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
create trigger proteger_grupo_membros before insert or update on public.grupo_membros
  for each row execute function public.proteger_grupo_membros();

create function public.definir_vice_lider(p_alvo uuid, p_grupo uuid, p_conceder boolean) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.tem_papel('admin') then
    raise exception 'Apenas super admins podem nomear vice-líderes' using errcode = '42501';
  end if;
  if p_conceder then
    insert into public.grupo_membros (grupo_id, user_id, funcao, status)
    values (p_grupo, p_alvo, 'vice_lider', 'ativo')
    on conflict (grupo_id, user_id) do update set funcao = 'vice_lider', status = 'ativo';
  else
    update public.grupo_membros set funcao = 'integrante'
    where grupo_id = p_grupo and user_id = p_alvo and funcao = 'vice_lider';
  end if;
  perform public.registrar_auditoria(
    case when p_conceder then 'nomear_vice_lider' else 'retirar_vice_lider' end,
    'grupo_membros', p_alvo::text, jsonb_build_object('grupo', p_grupo));
end $$;

/* Quem monta escala: líder e vice do grupo, e quem edita o site inteiro. */
create function public.pode_escalar(p_grupo uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.tem_papel('editor') or exists (select 1 from public.grupo_membros
    where grupo_id = p_grupo and user_id = (select auth.uid()) and funcao in ('lider', 'vice_lider') and status = 'ativo');
$$;

create table public.escalas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  data date not null,
  hora time,
  titulo text not null check (length(titulo) between 1 and 120),
  observacao text check (length(observacao) <= 500),
  criado_por uuid references auth.users(id) on delete set null,
  atualizado_em timestamptz not null default now()
);
create index escalas_grupo_data on public.escalas (grupo_id, data);
create table public.escala_itens (
  id uuid primary key default gen_random_uuid(),
  escala_id uuid not null references public.escalas(id) on delete cascade,
  ordem smallint not null,
  funcao text not null default '' check (length(funcao) <= 60),
  nome text not null default '' check (length(nome) <= 80),
  user_id uuid references auth.users(id) on delete set null
);
create index escala_itens_escala on public.escala_itens (escala_id, ordem);
create index escala_itens_pessoa on public.escala_itens (user_id) where user_id is not null;

create function public.pode_ver_escala(p_escala uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.escalas e where e.id = p_escala
    and (public.pode_escalar(e.grupo_id) or public.e_membro_do_grupo(e.grupo_id)
      or exists (select 1 from public.escala_itens i where i.escala_id = e.id and i.user_id = (select auth.uid()))));
$$;

alter table public.escalas enable row level security;
alter table public.escala_itens enable row level security;
revoke all on public.escalas, public.escala_itens from anon, authenticated;
grant select, delete on public.escalas to authenticated;
grant select on public.escala_itens to authenticated;
create policy "escalas: grupo e escalados leem" on public.escalas for select to authenticated using (public.pode_ver_escala(id));
create policy "escalas: líder e vice apagam" on public.escalas for delete to authenticated using (public.pode_escalar(grupo_id));
create policy "escala_itens: quem vê a escala" on public.escala_itens for select to authenticated using (public.pode_ver_escala(escala_id));
create policy "grupos: vice-líder lê o seu" on public.grupos for select to authenticated using (public.pode_escalar(id));

-- Um aviso por pessoa em cada escala; some junto com a escala.
alter table public.avisos add column escala_id uuid references public.escalas(id) on delete cascade;
create unique index avisos_user_escala on public.avisos (user_id, escala_id);
create index avisos_escala on public.avisos (escala_id) where escala_id is not null;

/* Nomes para sugerir: quem é do grupo e quem já foi escalado nele. Não devolve e-mail. */
create function public.pessoas_da_escala(p_grupo uuid) returns table (user_id uuid, nome text)
language sql stable security definer set search_path to '' as $$
  select p.id, coalesce(nullif(p.nome, ''), nullif(p.apelido, ''), 'Integrante')
  from public.perfis p
  where public.pode_escalar(p_grupo) and p.id in (
    select gm.user_id from public.grupo_membros gm where gm.grupo_id = p_grupo and gm.status = 'ativo'
    union
    select i.user_id from public.escala_itens i join public.escalas e on e.id = i.escala_id where e.grupo_id = p_grupo and i.user_id is not null)
  order by 2;
$$;

/* Salva a escala inteira de uma vez e avisa quem está nela. p_itens: [{funcao, nome, email, user_id}] */
create function public.salvar_escala(p_id uuid, p_grupo uuid, p_data date, p_hora time, p_titulo text, p_observacao text, p_itens jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
  v_id uuid := p_id;
  v_pessoas uuid[];
  v_item record;
  v_email text;
  v_user uuid;
  v_sem_conta text[] := '{}';
  v_quando text;
begin
  if not public.pode_escalar(p_grupo) then
    raise exception 'Só o líder e o vice-líder montam a escala deste grupo' using errcode = '42501';
  end if;
  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) > 60 then
    raise exception 'A escala pode ter até 60 linhas';
  end if;
  -- Antes de trocar as linhas: senão a pessoa já escalada perderia a ligação ao salvar de novo.
  v_pessoas := array(select user_id from public.pessoas_da_escala(p_grupo));

  if v_id is null then
    insert into public.escalas (grupo_id, data, hora, titulo, observacao, criado_por)
    values (p_grupo, p_data, p_hora, trim(p_titulo), nullif(trim(p_observacao), ''), (select auth.uid())) returning id into v_id;
  else
    update public.escalas set data = p_data, hora = p_hora, titulo = trim(p_titulo),
      observacao = nullif(trim(p_observacao), ''), atualizado_em = now()
    where id = v_id and grupo_id = p_grupo;
    if not found then raise exception 'Esta escala não existe mais'; end if;
    delete from public.escala_itens where escala_id = v_id;
  end if;

  for v_item in select value, ordinality from jsonb_array_elements(p_itens) with ordinality loop
    v_user := null;
    v_email := lower(nullif(trim(v_item.value ->> 'email'), ''));
    if v_email is not null then
      select u.id into v_user from auth.users u where lower(u.email) = v_email and u.email_confirmed_at is not null limit 1;
      if v_user is null then v_sem_conta := v_sem_conta || v_email; end if;
    elsif (v_item.value ->> 'user_id') is not null and (v_item.value ->> 'user_id')::uuid = any (v_pessoas) then
      v_user := (v_item.value ->> 'user_id')::uuid;
    end if;
    insert into public.escala_itens (escala_id, ordem, funcao, nome, user_id)
    values (v_id, v_item.ordinality, coalesce(trim(v_item.value ->> 'funcao'), ''), coalesce(trim(v_item.value ->> 'nome'), ''), v_user);
  end loop;

  -- Saiu da escala, ou a data já passou: o aviso some.
  delete from public.avisos a where a.escala_id = v_id
    and (p_data < (now() at time zone 'America/Sao_Paulo')::date
      or not exists (select 1 from public.escala_itens i where i.escala_id = v_id and i.user_id = a.user_id));
  if p_data >= (now() at time zone 'America/Sao_Paulo')::date then
    v_quando := to_char(p_data, 'DD/MM') || coalesce(' às ' || to_char(p_hora, 'HH24:MI'), '');
    insert into public.avisos (user_id, escala_id, titulo, texto, link)
    select i.user_id, v_id, 'Você está na escala: ' || (select g.nome from public.grupos g where g.id = p_grupo),
           v_quando || ' · ' || trim(p_titulo) || coalesce(' · ' || nullif(string_agg(nullif(i.funcao, ''), ', ' order by i.ordem), ''), ''), '/perfil/escalas'
    from public.escala_itens i where i.escala_id = v_id and i.user_id is not null group by i.user_id
    on conflict (user_id, escala_id) do update
      set titulo = excluded.titulo, texto = excluded.texto, lido_em = null, criado_em = now()
      where (public.avisos.titulo, public.avisos.texto) is distinct from (excluded.titulo, excluded.texto);
  end if;

  return jsonb_build_object('id', v_id, 'sem_conta', to_jsonb(v_sem_conta));
end $$;

do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('definir_vice_lider', 'pode_escalar', 'pode_ver_escala', 'pessoas_da_escala', 'salvar_escala', 'proteger_grupo_membros')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- O histórico de acessos passa a mostrar também o vice-líder.
create or replace function public.historico_acessos(p_alvo uuid)
returns table(criado_em timestamptz, acao text, papel text, grupo text, por text)
language sql stable security definer set search_path = '' as $$
  select a.criado_em, a.acao, a.detalhes->>'papel',
         (select g.nome from public.grupos g where g.id::text = a.detalhes->>'grupo'),
         coalesce((select coalesce(nullif(p.apelido, ''), p.nome) from public.perfis p where p.id = a.ator), 'sistema')
  from public.auditoria a
  where public.tem_papel('admin')
    and a.entidade_id = p_alvo::text
    and a.acao in ('conceder_papel', 'retirar_papel', 'nomear_lider', 'retirar_lider', 'nomear_vice_lider', 'retirar_vice_lider')
  order by a.criado_em desc
  limit 50;
$$;

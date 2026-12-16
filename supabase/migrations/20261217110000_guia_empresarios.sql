-- =====================================================================
-- Guia de empresários: qualquer pessoa com conta cadastra o negócio,
-- a igreja aprova antes de aparecer. O selo "Faz parte da comunidade"
-- só a administração (editor/super admin ou secretaria) coloca.
-- =====================================================================

create table public.empresas (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome            text not null check (char_length(nome) between 2 and 80),
  ramo            text not null check (ramo in ('alimentacao','beleza','saude','construcao','casa','automotivo','educacao','tecnologia','comunicacao','moda','eventos','servicos','juridico','financeiro','comercio','outro')),
  descricao       text check (char_length(descricao) <= 600),
  logo_url        text,
  bairro          text check (char_length(bairro) <= 80),
  cidade          text not null default 'Jundiaí' check (char_length(cidade) <= 80),
  whatsapp        text check (whatsapp ~ '^[0-9]{10,13}$'),
  instagram       text check (char_length(instagram) <= 200),
  site            text check (site ~ '^https?://' and char_length(site) <= 200),
  autorizo        boolean not null check (autorizo),
  status          text not null default 'pendente' check (status in ('pendente','publicado','recusado','oculto')),
  selo_comunidade boolean not null default false,
  destaque        boolean not null default false,
  aprovado_por    uuid references auth.users (id) on delete set null,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
alter table public.empresas enable row level security;
create index empresas_status_idx on public.empresas (status, ramo);
create index empresas_user_idx on public.empresas (user_id);

/** Quem cuida do guia: editor (inclui super admin) ou secretaria. */
create or replace function public.cuida_do_guia()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.tem_papel('editor') or public.tem_papel('secretaria');
$$;
grant execute on function public.cuida_do_guia() to authenticated;

create policy "empresas: publicadas para todos" on public.empresas for select to anon, authenticated
  using (status = 'publicado');
create policy "empresas: dono vê as suas" on public.empresas for select to authenticated
  using (user_id = (select auth.uid()));
create policy "empresas: administração vê todas" on public.empresas for select to authenticated
  using (public.cuida_do_guia());
create policy "empresas: dono cadastra" on public.empresas for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "empresas: dono edita" on public.empresas for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "empresas: administração edita" on public.empresas for update to authenticated
  using (public.cuida_do_guia()) with check (public.cuida_do_guia());
create policy "empresas: dono ou administração apaga" on public.empresas for delete to authenticated
  using (user_id = (select auth.uid()) or public.cuida_do_guia());

/**
 * Proteções: o dono nunca dá a si mesmo selo, destaque ou aprovação;
 * qualquer mudança feita pelo dono volta para "pendente" (a igreja revê).
 */
create or replace function public.empresas_proteger()
returns trigger language plpgsql security definer set search_path = '' as $$
declare adm boolean := (select auth.uid()) is null or public.cuida_do_guia();
begin
  new.atualizado_em := now();
  if tg_op = 'INSERT' then
    if (select count(*) from public.empresas where user_id = new.user_id) >= 3 and not adm then
      raise exception 'Cada pessoa pode cadastrar até 3 negócios.' using errcode = '54000';
    end if;
    if not adm then
      new.status := 'pendente'; new.selo_comunidade := false; new.destaque := false; new.aprovado_por := null;
    end if;
  elsif not adm then
    new.selo_comunidade := old.selo_comunidade;
    new.destaque := old.destaque;
    new.aprovado_por := old.aprovado_por;
    new.user_id := old.user_id;
    -- O dono pode esconder o próprio anúncio; qualquer outra mudança volta para revisão.
    new.status := case when new.status = 'oculto' then 'oculto' else 'pendente' end;
  else
    if new.status = 'publicado' and old.status is distinct from 'publicado' then
      new.aprovado_por := (select auth.uid());
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.empresas_proteger() from public, anon, authenticated;
create trigger empresas_proteger before insert or update on public.empresas
  for each row execute function public.empresas_proteger();

-- Registro no histórico quando a administração muda selo ou aprovação.
create or replace function public.empresas_auditar()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.cuida_do_guia() and (new.status is distinct from old.status or new.selo_comunidade is distinct from old.selo_comunidade or new.destaque is distinct from old.destaque) then
    perform public.registrar_auditoria('guia_empresarios', 'empresas', new.id::text,
      jsonb_build_object('status', new.status, 'selo', new.selo_comunidade, 'destaque', new.destaque));
  end if;
  return new;
end $$;
revoke execute on function public.empresas_auditar() from public, anon, authenticated;
create trigger empresas_auditar after update on public.empresas
  for each row execute function public.empresas_auditar();

-- Logo: cada pessoa envia só para a própria pasta empresas/<id dela>/
create policy "publico: logo do próprio negócio" on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and (storage.foldername(name))[1] = 'empresas' and (storage.foldername(name))[2] = (select auth.uid())::text);

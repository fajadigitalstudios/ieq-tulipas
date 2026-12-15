-- Quarto de guerra: cada pessoa marca "Orando" e depois "Já orei"
alter table public.oracao_oramos add column if not exists estado text not null default 'orei' check (estado in ('orando', 'orei')),
  add column if not exists atualizado_em timestamptz not null default now();
alter table public.oracoes add column if not exists orando int not null default 0;
grant select (orando) on public.oracoes to anon, authenticated;

create or replace function public.contar_oramos() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := coalesce(new.oracao_id, old.oracao_id);
begin
  update public.oracoes o set
    oramos = (select count(*) from public.oracao_oramos x where x.oracao_id = v_id and x.estado = 'orei'),
    orando = (select count(*) from public.oracao_oramos x where x.oracao_id = v_id and x.estado = 'orando')
  where o.id = v_id;
  return null;
end $$;
create or replace trigger oracao_oramos_contar after insert or update or delete on public.oracao_oramos for each row execute function public.contar_oramos();

-- Alterna: (nada) → orando → orei → orando de novo. Só em pedidos aprovados e públicos.
create or replace function public.alternar_oracao(p_oracao uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_estado text;
begin
  if v_user is null then raise exception 'Entre na sua conta'; end if;
  if not exists (select 1 from public.oracoes where id = p_oracao and status = 'aprovado' and visibilidade = 'publicacao') then
    raise exception 'Pedido indisponível';
  end if;
  select estado into v_estado from public.oracao_oramos where oracao_id = p_oracao and user_id = v_user;
  if v_estado is null then
    insert into public.oracao_oramos (oracao_id, user_id, estado) values (p_oracao, v_user, 'orando');
    return 'orando';
  end if;
  update public.oracao_oramos set estado = case when estado = 'orando' then 'orei' else 'orando' end, atualizado_em = now()
    where oracao_id = p_oracao and user_id = v_user returning estado into v_estado;
  return v_estado;
end $$;
revoke execute on function public.alternar_oracao(uuid) from anon;

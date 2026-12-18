-- Game Show: jogos montados por quem apresenta. Cada pessoa vê e mexe só nos seus.
create table public.gs_jogos (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 80),
  perguntas jsonb not null default '[]' check (jsonb_typeof(perguntas) = 'array' and jsonb_array_length(perguntas) <= 50 and pg_column_size(perguntas) < 100000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index gs_jogos_dono on public.gs_jogos (dono_id, atualizado_em desc);
alter table public.gs_jogos enable row level security;
revoke all on public.gs_jogos from anon;
grant select, insert, update, delete on public.gs_jogos to authenticated;
create policy "gs_jogos: dono" on public.gs_jogos for all to authenticated
  using (dono_id = (select auth.uid())) with check (dono_id = (select auth.uid()));

-- Data da última mudança e limite de 100 jogos por pessoa
create function public.gs_jogos_antes() returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  if tg_op = 'INSERT' and (select count(*) from public.gs_jogos where dono_id = new.dono_id) >= 100 then
    raise exception 'Você já tem 100 jogos salvos. Apague um para salvar outro.';
  end if;
  return new;
end $$;
create trigger gs_jogos_antes before insert or update on public.gs_jogos for each row execute function public.gs_jogos_antes();

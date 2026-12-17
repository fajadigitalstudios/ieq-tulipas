-- Devocional diário automático (calendário até 31/12/2028, guardado no código do site).
-- O progresso passa a ser por data, para valer tanto para devocionais do painel quanto para os automáticos.

create table public.devocional_feito (
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data      date not null,
  passo     text not null check (passo in ('frase', 'passagem', 'devocional', 'oracao')),
  dia       date not null default current_date,
  criado_em timestamptz not null default now(),
  primary key (user_id, data, passo)
);
alter table public.devocional_feito enable row level security;
create policy "devocional feito: dono" on public.devocional_feito for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create index devocional_feito_dia on public.devocional_feito (user_id, dia desc);

-- Progresso nos planos de leitura por tema (os planos ficam no código; aqui só o que a pessoa leu)
create table public.plano_tema_lido (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_slug   text not null check (char_length(plano_slug) <= 80),
  dia          int not null check (dia between 1 and 60),
  concluido_em timestamptz not null default now(),
  primary key (user_id, plano_slug, dia)
);
alter table public.plano_tema_lido enable row level security;
create policy "plano tema lido: dono" on public.plano_tema_lido for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter table public.grupo_lideres
  add column if not exists papel text not null default 'lider' check (papel in ('lider','subdiretoria','membro')),
  add column if not exists bio text,
  add column if not exists instagram text;
alter table public.galerias add column if not exists grupo_id uuid references public.grupos(id) on delete set null;
create index if not exists galerias_grupo_idx on public.galerias(grupo_id);
alter table public.cursos add column if not exists para_quem text not null default 'participantes' check (para_quem in ('participantes','lideres'));
update public.cursos set para_quem = 'lideres'
  where slug in ('trilha-de-ensino-jornada-pedagogica','escola-ministerial-servir-e-liderar','trilha-ministerial-lideranca-forte','trilha-ministerial-paixao-e-ousadia');

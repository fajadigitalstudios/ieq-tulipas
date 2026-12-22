-- Anuário dos líderes: foto, nome, até 5 cargos e uma linha de apelido ou frase.
create table public.anuario (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  cargos        text[] not null default '{}' check (cardinality(cargos) <= 5),
  frase         text check (char_length(frase) <= 80),
  foto_url      text,
  ordem         int not null default 0,
  status        public.status_publicacao not null default 'rascunho',
  atualizado_em timestamptz not null default now()
);
alter table public.anuario enable row level security;
create trigger anuario_atualizado before update on public.anuario for each row execute function public.tocar_atualizado_em();
create trigger anuario_auditoria after insert or update or delete on public.anuario for each row execute function public.auditar_conteudo();
create policy "anuario: público" on public.anuario for select using (public.visivel(status, null) or public.e_equipe());
create policy "anuario: editor" on public.anuario for all to authenticated using (public.tem_papel('editor')) with check (public.tem_papel('editor'));
grant select on public.anuario to anon;
grant select, insert, update, delete on public.anuario to authenticated;

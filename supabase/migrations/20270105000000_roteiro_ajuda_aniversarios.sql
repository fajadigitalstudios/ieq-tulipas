-- Roteiro do culto (Mídia, Sonoplastia e pastores), acompanhamento de visitantes, mural de ajuda e aniversariantes.

/* Um roteiro por culto da agenda. A Recepção fica de fora a pedido da igreja. */
create table public.roteiros (
  evento_id uuid primary key references public.eventos (id) on delete cascade,
  itens jsonb not null check (jsonb_typeof(itens) = 'array' and jsonb_array_length(itens) between 1 and 40 and length(itens::text) <= 30000),
  atualizado_em timestamptz not null default now()
);
create trigger roteiros_atualizado before update on public.roteiros for each row execute function public.tocar_atualizado_em();
alter table public.roteiros enable row level security;
revoke all on public.roteiros from anon, authenticated;
grant select, delete, insert (evento_id, itens), update (itens) on public.roteiros to authenticated;
create policy "roteiro: mídia, sonoplastia e pastores" on public.roteiros for all to authenticated
  using ((select public.sou_da_area(array['midia', 'sonoplastia'])))
  with check ((select public.sou_da_area(array['midia', 'sonoplastia'])));

-- Acompanhar quem visitou ou aceitou Jesus: quem vai falar com a pessoa e o próximo passo.
alter table public.visitantes drop constraint visitantes_quer_check;
alter table public.visitantes add constraint visitantes_quer_check check (quer in ('conhecer', 'celula', 'pastor', 'decisao'));
alter table public.visitantes
  add column responsavel text check (char_length(responsavel) <= 80),
  add column proximo text check (char_length(proximo) <= 300);
grant insert (nome, telefone, quer), update (responsavel, proximo) on public.visitantes to authenticated;
create policy "visitantes: pastores e secretaria anotam" on public.visitantes for insert to authenticated with check (public.tem_papel('secretaria'));

/* Mural de ajuda. O nome e o telefone só chegam aos pastores e à secretaria, que leem antes de mostrar o pedido. */
create table public.ajudas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('carona', 'cesta', 'visita', 'outro')),
  texto text not null check (char_length(texto) between 5 and 300),
  telefone text not null check (telefone ~ '^[0-9]{10,13}$'),
  situacao text not null default 'nova' check (situacao in ('nova', 'mural', 'resolvida')),
  criado_em timestamptz not null default now()
);
create index ajudas_user on public.ajudas (user_id);
create table public.ajuda_ofertas (
  ajuda_id uuid not null references public.ajudas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  telefone text not null check (telefone ~ '^[0-9]{10,13}$'),
  criado_em timestamptz not null default now(),
  primary key (ajuda_id, user_id)
);
create index ajuda_ofertas_user on public.ajuda_ofertas (user_id);
alter table public.ajudas enable row level security;
alter table public.ajuda_ofertas enable row level security;
revoke all on public.ajudas, public.ajuda_ofertas from anon, authenticated;
grant select, delete, update (texto, situacao) on public.ajudas to authenticated;
create policy "ajudas: a pessoa e a equipe leem" on public.ajudas for select to authenticated using (user_id = (select auth.uid()) or public.tem_papel('secretaria'));
create policy "ajudas: a equipe cuida" on public.ajudas for update to authenticated using (public.tem_papel('secretaria')) with check (public.tem_papel('secretaria'));
create policy "ajudas: a pessoa e a equipe apagam" on public.ajudas for delete to authenticated using (user_id = (select auth.uid()) or public.tem_papel('secretaria'));
select cron.schedule('ajudas-antigas', '50 6 * * *', $$delete from public.ajudas where criado_em < now() - interval '3 months'$$);

/** Avisa pastores e secretaria, no máximo um aviso a cada 2 horas. */
create function public.avisar_ajuda(p_titulo text) returns void
language sql security definer set search_path to '' as $$
  insert into public.avisos (user_id, titulo, texto, link)
  select distinct pu.user_id, p_titulo, 'Toque para ver no mural de ajuda.', '/painel/ajuda'
  from public.papeis_usuarios pu
  where pu.papel in ('admin', 'secretaria')
    and not exists (select 1 from public.avisos a where a.user_id = pu.user_id and a.titulo = p_titulo and a.criado_em > now() - interval '2 hours');
$$;

create function public.pedir_ajuda(p_tipo text, p_texto text, p_telefone text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := auth.uid();
begin
  if v_eu is null then raise exception 'Entre na sua conta.'; end if;
  if exists (select 1 from public.ajudas where user_id = v_eu and texto = btrim(p_texto) and criado_em > now() - interval '1 day') then return; end if;
  if (select count(*) from public.ajudas where user_id = v_eu and criado_em > now() - interval '1 day') >= 3 then raise exception 'limite_do_dia'; end if;
  insert into public.ajudas (user_id, tipo, texto, telefone) values (v_eu, p_tipo, btrim(p_texto), regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g'));
  perform public.avisar_ajuda('Alguém pediu ajuda');
end $$;

/** O mural que os membros veem: sem nome e sem telefone. */
create function public.mural_de_ajuda() returns table (id uuid, tipo text, texto text, minha boolean, ja_ofereci boolean)
language sql stable security definer set search_path to '' as $$
  select a.id, a.tipo, a.texto, a.user_id = (select auth.uid()),
    exists (select 1 from public.ajuda_ofertas o where o.ajuda_id = a.id and o.user_id = (select auth.uid()))
  from public.ajudas a where a.situacao = 'mural' and (select auth.uid()) is not null order by a.criado_em desc limit 100;
$$;

create function public.oferecer_ajuda(p_id uuid, p_telefone text) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null then raise exception 'Entre na sua conta.'; end if;
  if not exists (select 1 from public.ajudas where id = p_id and situacao = 'mural' and user_id <> auth.uid()) then raise exception 'Este pedido não está mais no mural.'; end if;
  insert into public.ajuda_ofertas (ajuda_id, user_id, telefone) values (p_id, auth.uid(), regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g'))
  on conflict (ajuda_id, user_id) do update set telefone = excluded.telefone;
  perform public.avisar_ajuda('Alguém quer ajudar');
end $$;

/** Só pastores e secretaria: de quem é cada pedido e quem se ofereceu. */
create function public.ajudas_da_equipe() returns table (id uuid, tipo text, texto text, telefone text, situacao text, criado_em timestamptz, nome text, ofertas jsonb)
language sql stable security definer set search_path to '' as $$
  select a.id, a.tipo, a.texto, a.telefone, a.situacao, a.criado_em, coalesce(nullif(p.nome, ''), 'Sem nome'),
    coalesce((select jsonb_agg(jsonb_build_object('nome', coalesce(nullif(q.nome, ''), 'Sem nome'), 'telefone', o.telefone) order by o.criado_em)
      from public.ajuda_ofertas o left join public.perfis q on q.id = o.user_id where o.ajuda_id = a.id), '[]'::jsonb)
  from public.ajudas a left join public.perfis p on p.id = a.user_id
  where (select public.tem_papel('secretaria'))
  order by array_position(array['nova', 'mural', 'resolvida'], a.situacao), a.criado_em desc limit 200;
$$;

/* Aniversário: só dia e mês, sem o ano. Estar aqui já é a autorização; apagar a linha é voltar atrás. */
create table public.aniversarios (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  dia smallint not null,
  mes smallint not null,
  check (make_date(2000, mes, dia) is not null)
);
alter table public.aniversarios enable row level security;
revoke all on public.aniversarios from anon, authenticated;
grant select, insert, update, delete on public.aniversarios to authenticated;
create policy "aniversário: cada um cuida do seu" on public.aniversarios for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.aniversariantes(p_mes int) returns table (dia smallint, nome text)
language sql stable security definer set search_path to '' as $$
  select a.dia, p.nome from public.aniversarios a join public.perfis p on p.id = a.user_id
  where a.mes = p_mes and nullif(p.nome, '') is not null
    and ((select public.sou_da_area(array['midia', 'recepcao', 'sonoplastia'])) or (select public.tem_papel('secretaria')))
  order by a.dia, p.nome;
$$;

revoke execute on function public.avisar_ajuda(text), public.pedir_ajuda(text, text, text), public.mural_de_ajuda(), public.oferecer_ajuda(uuid, text), public.ajudas_da_equipe(), public.aniversariantes(int) from public, anon, authenticated;
grant execute on function public.pedir_ajuda(text, text, text), public.mural_de_ajuda(), public.oferecer_ajuda(uuid, text), public.ajudas_da_equipe(), public.aniversariantes(int) to authenticated;

update public.paginas set corpo = replace(replace(corpo,
  'aparece no telão do culto e some dessa lista no dia seguinte.',
  'aparece no telão do culto e some dessa lista no dia seguinte. No cartão, a equipe anota também quem vai falar com você e o próximo passo. Se você contar para alguém da equipe que aceitou Jesus e autorizar, ela pode preencher o cartão para você.'),
  'ela pode aparecer no telão, e é apagada depois de 6 meses.',
  E'ela pode aparecer no telão, e é apagada depois de 6 meses.\n\n**Mural de ajuda, só se você pedir ou oferecer:** o seu nome e o seu WhatsApp são vistos só pelos pastores e pela secretaria. No mural aparece o pedido, sem o seu nome, depois que a equipe lê. Apagamos depois de 3 meses, ou antes se você apagar.\n\n**Aniversário, só se você preencher no perfil:** guardamos o dia e o mês, sem o ano. A equipe do culto e a secretaria veem a lista do mês, e o seu nome pode aparecer no telão. Você apaga quando quiser, no perfil.')
where slug = 'privacidade';

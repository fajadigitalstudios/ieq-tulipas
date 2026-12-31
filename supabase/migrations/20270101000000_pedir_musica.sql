-- Pedir música ao louvor. A equipe vê a música, nunca quem pediu. Some depois de 3 meses.
create table public.musicas_pedidas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null check (char_length(titulo) between 2 and 100),
  artista text check (char_length(artista) between 1 and 80),
  vai_tocar boolean not null default false,
  criado_em timestamptz not null default now()
);
create index musicas_pedidas_pessoa on public.musicas_pedidas (user_id, criado_em desc);
alter table public.musicas_pedidas enable row level security;
revoke all on public.musicas_pedidas from anon, authenticated;
grant select, delete on public.musicas_pedidas to authenticated;
create policy "musicas pedidas: a pessoa lê as suas" on public.musicas_pedidas for select to authenticated using (user_id = (select auth.uid()));
create policy "musicas pedidas: a pessoa tira as suas" on public.musicas_pedidas for delete to authenticated using (user_id = (select auth.uid()));

/** Pastores e a equipe do grupo Louvor (líder, vice-líder e colaborador). */
create function public.cuida_do_louvor() returns boolean language sql stable security definer set search_path to '' as $$
  select public.tem_papel('admin') or exists (
    select 1 from public.grupo_membros m join public.grupos g on g.id = m.grupo_id
    where m.user_id = (select auth.uid()) and m.status = 'ativo' and m.funcao in ('lider', 'vice_lider', 'colaborador') and g.slug = 'louvor')
$$;

create function public.pedir_musica(p_titulo text, p_artista text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := auth.uid(); v_titulo text := btrim(p_titulo);
begin
  if v_eu is null then raise exception 'Entre na sua conta para pedir.'; end if;
  -- Dois toques em enviar não criam dois pedidos
  if exists (select 1 from public.musicas_pedidas where user_id = v_eu and lower(titulo) = lower(v_titulo) and not vai_tocar) then return; end if;
  if (select count(*) from public.musicas_pedidas where user_id = v_eu and criado_em > now() - interval '7 days') >= 5 then
    raise exception 'limite_da_semana';
  end if;
  insert into public.musicas_pedidas (user_id, titulo, artista) values (v_eu, v_titulo, nullif(btrim(p_artista), ''));
  -- No máximo um aviso por dia para a liderança, não um por pedido
  if not exists (select 1 from public.avisos where link = '/painel/musicas' and criado_em > now() - interval '1 day') then
    perform public.avisar_lideranca((select id from public.grupos where slug = 'louvor'), v_eu, 'Pediram música ao louvor', 'Toque para ver a lista.', '/painel/musicas');
  end if;
end $$;

/** A lista para a equipe, sem dizer quem pediu. Para as outras pessoas volta vazia. */
create function public.musicas_para_o_louvor() returns table (id uuid, titulo text, artista text, vai_tocar boolean, criado_em timestamptz)
language sql stable security definer set search_path to '' as $$
  select m.id, m.titulo, m.artista, m.vai_tocar, m.criado_em from public.musicas_pedidas m
  where (select public.cuida_do_louvor()) order by m.criado_em desc limit 1000
$$;

/** "Vamos tocar" avisa quem pediu; "tirar da lista" apaga sem avisar. */
create function public.responder_musicas(p_ids uuid[], p_tocar boolean) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.cuida_do_louvor() then raise exception 'Só a equipe do louvor responde.'; end if;
  if p_tocar then
    with m as (update public.musicas_pedidas set vai_tocar = true where id = any (p_ids) and not vai_tocar returning user_id, titulo)
    insert into public.avisos (user_id, titulo, texto, link)
    select distinct on (user_id) user_id, 'O louvor vai tocar a música que você pediu', titulo, '/assistir/pedir-musica' from m;
  else
    delete from public.musicas_pedidas where id = any (p_ids);
  end if;
end $$;

revoke execute on function public.cuida_do_louvor(), public.pedir_musica(text, text), public.musicas_para_o_louvor(), public.responder_musicas(uuid[], boolean) from public, anon;
grant execute on function public.cuida_do_louvor(), public.pedir_musica(text, text), public.musicas_para_o_louvor(), public.responder_musicas(uuid[], boolean) to authenticated;

select cron.schedule('musicas-antigas', '40 6 * * *', $$delete from public.musicas_pedidas where criado_em < now() - interval '3 months'$$);

update public.paginas set corpo = replace(corpo, 'quem monta a escala vê as datas, sem o motivo.',
  'quem monta a escala vê as datas, sem o motivo. Se você pedir uma música, a equipe do louvor vê só a música, sem o seu nome, e o pedido é apagado depois de 3 meses.')
where slug = 'privacidade';

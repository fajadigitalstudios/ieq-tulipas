-- O pedido de música passa a ser para a playlist "Mais populares" do site, não mais para o ministério de Louvor.
drop function public.musicas_para_o_louvor();
drop function public.responder_musicas(uuid[], boolean);
drop function public.cuida_do_louvor();
alter table public.musicas_pedidas drop column vai_tocar,
  add column item_id uuid references public.playlist_itens (id) on delete set null;

insert into public.playlists (slug, titulo, descricao, area, cor_fundo, ordem, status, demo)
values ('mais-populares', 'Mais populares', 'Louvores entre os mais tocados do gospel no Brasil, segundo o site Letras (dezembro de 2026), e os que a nossa igreja pede.', 'louvor', '#6d28d9', -5, 'publicado', false);
-- As mais tocadas (ordem do Letras), sem as duas de Natal
insert into public.playlist_itens (playlist_id, titulo, artista, provedor, midia_id, ordem)
select p.id, l.titulo, l.artista, 'youtube', l.youtube_id, l.ordem
from public.louvores l, public.playlists p
where p.slug = 'mais-populares' and l.ordem between 1 and 52 and l.youtube_id is not null and l.titulo not in ('Noite de Paz', 'Vem Chegando o Natal');

create or replace function public.pedir_musica(p_titulo text, p_artista text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_eu uuid := auth.uid(); v_titulo text := btrim(p_titulo); v_artista text := nullif(btrim(p_artista), ''); v_item uuid;
begin
  if v_eu is null then raise exception 'Entre na sua conta para pedir.'; end if;
  -- Cada pessoa conta uma vez por música
  if exists (select 1 from public.musicas_pedidas where user_id = v_eu and lower(titulo) = lower(v_titulo)) then return; end if;
  if (select count(*) from public.musicas_pedidas where user_id = v_eu and criado_em > now() - interval '7 days') >= 5 then
    raise exception 'limite_da_semana';
  end if;
  -- A música já está na playlist: o pedido só faz ela subir
  select i.id into v_item from public.playlist_itens i join public.playlists p on p.id = i.playlist_id
  where p.slug = 'mais-populares' and (
    (lower(i.titulo) = lower(v_titulo) and (v_artista is null or lower(i.artista) = lower(v_artista)))
    or i.id in (select m.item_id from public.musicas_pedidas m where lower(m.titulo) = lower(v_titulo) and (v_artista is null or m.artista is null or lower(m.artista) = lower(v_artista))))
  order by i.ordem limit 1;
  insert into public.musicas_pedidas (user_id, titulo, artista, item_id) values (v_eu, v_titulo, v_artista, v_item);
  if v_item is not null then
    update public.playlist_itens set ordem = least(ordem, 0) - 1 where id = v_item;
  -- No máximo um aviso por dia para a equipe, não um por pedido
  elsif not exists (select 1 from public.avisos where link = '/painel/musicas' and criado_em > now() - interval '1 day') then
    perform public.avisar_lideranca(null, v_eu, 'Pediram música para a playlist', 'Toque para ver a lista.', '/painel/musicas');
  end if;
end $$;

/** O que falta colocar na playlist, sem dizer quem pediu. Só para quem edita o site; para as outras pessoas volta vazia. */
create function public.musicas_a_colocar() returns table (id uuid, titulo text, artista text)
language sql stable security definer set search_path to '' as $$
  select m.id, m.titulo, m.artista from public.musicas_pedidas m
  where (select public.tem_papel('editor')) and m.item_id is null order by m.criado_em desc limit 1000
$$;

/** Coloca o vídeo na playlist (quanto mais pedidos, mais alto) e avisa quem pediu. */
create function public.colocar_na_playlist(p_ids uuid[], p_video text, p_titulo text, p_artista text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_lista uuid; v_item uuid; v_n int;
begin
  if not public.tem_papel('editor') then raise exception 'Só a equipe do site mexe na playlist.'; end if;
  if p_video !~ '^[A-Za-z0-9_-]{11}$' then raise exception 'Vídeo inválido.'; end if;
  select id into v_lista from public.playlists where slug = 'mais-populares';
  if v_lista is null then raise exception 'A playlist Mais populares não existe.'; end if;
  select count(*) into v_n from public.musicas_pedidas where id = any (p_ids) and item_id is null;
  if v_n = 0 then return; end if;
  update public.playlist_itens set ordem = least(ordem, 0) - v_n where playlist_id = v_lista and midia_id = p_video returning id into v_item;
  if v_item is null then
    insert into public.playlist_itens (playlist_id, titulo, artista, provedor, midia_id, ordem) values (v_lista, p_titulo, p_artista, 'youtube', p_video, -v_n) returning id into v_item;
  end if;
  with m as (update public.musicas_pedidas set item_id = v_item where id = any (p_ids) and item_id is null returning user_id, titulo)
  insert into public.avisos (user_id, titulo, texto, link)
  select distinct on (user_id) user_id, 'Sua música entrou na playlist', titulo, '/assistir/playlists/mais-populares' from m;
end $$;

create function public.tirar_pedidos_de_musica(p_ids uuid[]) returns void
language plpgsql security definer set search_path to '' as $$
begin
  if not public.tem_papel('editor') then raise exception 'Só a equipe do site mexe na playlist.'; end if;
  delete from public.musicas_pedidas where id = any (p_ids) and item_id is null;
end $$;

revoke execute on function public.musicas_a_colocar(), public.colocar_na_playlist(uuid[], text, text, text), public.tirar_pedidos_de_musica(uuid[]) from public, anon;
grant execute on function public.musicas_a_colocar(), public.colocar_na_playlist(uuid[], text, text, text), public.tirar_pedidos_de_musica(uuid[]) to authenticated;

update public.paginas set corpo = replace(corpo, 'Se você pedir uma música, a equipe do louvor vê só a música,', 'Se você pedir uma música para a playlist, a equipe do site vê só a música,') where slug = 'privacidade';

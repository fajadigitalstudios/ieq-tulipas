-- Todo vídeo do canal @IEQTulipas vira mensagem sozinho. O que o editor apagar não volta.
create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

-- Estilo do culto, para o filtro da página Assistir
alter table public.pregacoes add column if not exists estilo text;

-- Vídeos que já entraram uma vez (mesmo que depois tenham sido apagados)
create table public.videos_importados (
  video_id    text primary key,
  importado_em timestamptz not null default now()
);
alter table public.videos_importados enable row level security;
revoke all on public.videos_importados from anon, authenticated;
insert into public.videos_importados (video_id)
  select distinct midia_id from public.pregacoes where midia_provedor = 'youtube' and midia_id is not null
  on conflict do nothing;

/* Lê o feed do canal e cria uma mensagem para cada vídeo novo. Devolve quantas entraram. */
create function public.importar_videos_youtube(p_feed text) returns int
language plpgsql security definer set search_path to '' as $$
declare
  e text; v_id text; v_nome text; v_titulo text; v_slug text; v_partes text[]; v_descr text; n int := 0;
begin
  foreach e in array (regexp_split_to_array(coalesce(p_feed, ''), '<entry>'))[2:] loop
    v_id := substring(e from '<yt:videoId>([A-Za-z0-9_-]{11})</yt:videoId>');
    v_nome := trim(substring(e from '<title>([^<]*)</title>'));
    continue when v_id is null or coalesce(v_nome, '') = '';
    insert into public.videos_importados (video_id) values (v_id) on conflict do nothing;
    continue when not found or exists (select 1 from public.pregacoes where midia_id = v_id); -- já cadastrado à mão

    v_nome := replace(replace(replace(replace(replace(v_nome, '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&#39;', ''''), '&amp;', '&');
    v_descr := coalesce(substring(e from '<media:description>([^<]*)</media:description>'), '');
    -- "Deus Restaura | Salmos 126 | Culto da Virada com Pastor Fulano": o título é a primeira parte
    v_partes := regexp_split_to_array(v_nome, '\s+\|\s+');
    v_titulo := left(trim(v_partes[1]), 200);
    v_slug := trim(both '-' from regexp_replace(translate(lower(v_titulo), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'), '[^a-z0-9]+', '-', 'g'));
    v_slug := left(coalesce(nullif(v_slug, ''), 'mensagem'), 60);
    if exists (select 1 from public.pregacoes where slug = v_slug) then
      v_slug := v_slug || '-' || left(md5(v_id), 6);
    end if;

    insert into public.pregacoes (slug, titulo, pregador, data, passagem_principal, estilo, temas, midia_provedor, midia_id, midia_url, orientacao, status, demo)
    values (
      v_slug, v_titulo,
      coalesce(trim(substring(v_nome from '((?:Pr|Pra|Pastor|Pastora|Bispo|Bispa|Mission[áa]ri[oa])\.? [^|(#]+)')), 'IEQ Tulipas'),
      (coalesce(substring(e from '<published>([^<]+)</published>')::timestamptz, now()) at time zone 'America/Sao_Paulo')::date,
      (select trim(p) from unnest(v_partes[2:]) p where p ~ '^(?:[1-3] ?)?[[:alpha:]]+(?: dos [[:alpha:]]+)? \d+' limit 1),
      case
        when v_nome ~* 'santa ceia' then 'santaceia'
        when v_nome ~* 'virada|r[eé]veillon' then 'virada'
        when v_nome ~* 'jovens|flame' then 'jovens'
        when v_nome ~* 'mulheres' then 'mulheres'
        when v_nome ~* 'homens' then 'homens'
        when v_nome ~* 'casais' then 'casais'
        when v_nome ~* 'domingo' then 'domingo'
        when v_nome ~* 'quarta' then 'quarta'
        when v_nome ~* 'sexta' then 'sexta'
        when v_nome ~* 'especial|natal|p[áa]scoa' then 'especial'
      end,
      -- As hashtags da descrição viram temas
      coalesce((select array_agg(distinct lower(t[1])) from regexp_matches(v_nome || ' ' || v_descr, '(?:^|\s)#([[:alpha:]][[:alnum:]_]{1,29})', 'g') t where lower(t[1]) !~ '^(ieq|shorts|igreja|prega|culto)'), '{}'),
      'youtube', v_id, 'https://www.youtube.com/watch?v=' || v_id,
      case when e like '%youtube.com/shorts/%' then 'vertical' else 'horizontal' end,
      'publicado', false
    );
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.importar_videos_youtube(text) from public, anon, authenticated;

-- O feed oficial traz os 15 mais novos; a cada 30 minutos sobra folga
select cron.schedule('mensagens-do-youtube', '*/30 * * * *',
  $$select public.importar_videos_youtube((select content from extensions.http_get('https://www.youtube.com/feeds/videos.xml?channel_id=UCDz0nOEZ0v7z41KoZgZ4SVA') where status = 200))$$);

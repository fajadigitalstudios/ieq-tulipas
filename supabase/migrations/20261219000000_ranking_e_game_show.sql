-- =====================================================================
-- Ranking dos jogos: qualquer pessoa entra com um nome (com ou sem conta)
-- Game Show ao vivo: salas com código, jogadores sem conta, tudo por RPC
-- =====================================================================
alter table public.jogos_placar alter column user_id drop not null;
alter table public.jogos_placar add column if not exists nome text;
create index if not exists jogos_placar_jogo_idx on public.jogos_placar (jogo, pontos desc);

create or replace function public.nome_ok(p_nome text)
returns text language plpgsql immutable set search_path = '' as $$
declare n text := regexp_replace(trim(coalesce(p_nome, '')), '\s+', ' ', 'g');
begin
  if char_length(n) < 2 or char_length(n) > 20 then raise exception 'Use um nome de 2 a 20 letras'; end if;
  if n !~ '^[[:alnum:] .''-]+$' then raise exception 'Use só letras e números no nome'; end if;
  if lower(n) ~ '(porra|caralh|merda|puta|fod[ae]|buceta|cu |viad|bost|pqp|vsf|krl)' then raise exception 'Escolha outro nome'; end if;
  return n;
end $$;

/** Salva uma partida no ranking. Com conta: usa a conta; sem conta: só o nome. */
create or replace function public.salvar_recorde(p_jogo text, p_pontos int, p_nome text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_nome text := public.nome_ok(p_nome); v_uid uuid := (select auth.uid());
begin
  if p_jogo !~ '^[a-z0-9_-]{2,40}$' then raise exception 'Jogo inválido'; end if;
  if p_pontos < 0 or p_pontos > 1000000 then raise exception 'Pontuação inválida'; end if;
  if (select count(*) from public.jogos_placar where jogo = p_jogo and criado_em > now() - interval '1 minute') > 60 then
    raise exception 'Muita gente salvando agora. Tente de novo em um minuto.';
  end if;
  if v_uid is not null and exists (select 1 from public.jogos_placar where user_id = v_uid and jogo = p_jogo and criado_em > now() - interval '10 seconds') then
    raise exception 'Aguarde um pouco antes de salvar de novo';
  end if;
  insert into public.jogos_placar (jogo, user_id, nome, pontos, no_ranking) values (p_jogo, v_uid, v_nome, p_pontos, true);
end $$;
revoke execute on function public.salvar_recorde(text, int, text) from public;
grant execute on function public.salvar_recorde(text, int, text) to anon, authenticated;

/** Os melhores de um jogo (o melhor resultado de cada pessoa). */
create or replace function public.top_jogo(p_jogo text, p_limite int default 10)
returns table(nome text, pontos int, quando timestamptz)
language sql stable security definer set search_path = '' as $$
  select distinct on (quem) nome, pontos, criado_em from (
    select coalesce(j.user_id::text, lower(j.nome)) as quem,
           coalesce(j.nome, pf.apelido, split_part(pf.nome, ' ', 1), 'Jogador') as nome, j.pontos, j.criado_em
    from public.jogos_placar j left join public.perfis pf on pf.id = j.user_id
    where j.jogo = p_jogo and j.no_ranking
  ) t order by quem, pontos desc
$$;
create or replace function public.ranking_jogo(p_jogo text, p_limite int default 10)
returns table(nome text, pontos int, quando timestamptz)
language sql stable security definer set search_path = '' as $$
  select * from public.top_jogo(p_jogo, p_limite) order by pontos desc, quando limit least(p_limite, 50)
$$;
grant execute on function public.top_jogo(text, int), public.ranking_jogo(text, int) to anon, authenticated;

-- ---------------------------------------------------------- Game Show
create table if not exists public.gs_salas (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  anfitriao_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  titulo text not null default 'Game Show',
  estado text not null default 'espera' check (estado in ('espera', 'pergunta', 'resposta', 'placar', 'fim')),
  pergunta_n int not null default 0,
  total int not null default 10,
  enunciado text,
  opcoes jsonb,
  correta smallint,
  referencia text,
  segundos int not null default 20,
  pergunta_inicio timestamptz,
  criado_em timestamptz not null default now()
);
create table if not exists public.gs_jogadores (
  id uuid primary key default gen_random_uuid(),
  sala_id uuid not null references public.gs_salas (id) on delete cascade,
  nome text not null,
  token uuid not null default gen_random_uuid(),
  pontos int not null default 0,
  sequencia int not null default 0,
  criado_em timestamptz not null default now()
);
create index if not exists gs_jogadores_sala_idx on public.gs_jogadores (sala_id);
create table if not exists public.gs_respostas (
  sala_id uuid not null references public.gs_salas (id) on delete cascade,
  jogador_id uuid not null references public.gs_jogadores (id) on delete cascade,
  pergunta_n int not null,
  opcao smallint not null,
  ms int not null,
  correta boolean,
  pontos int not null default 0,
  primary key (sala_id, jogador_id, pergunta_n)
);
alter table public.gs_salas enable row level security;
alter table public.gs_jogadores enable row level security;
alter table public.gs_respostas enable row level security;
-- Sem políticas: tudo passa pelas funções abaixo.

create or replace function public.gs_criar(p_titulo text, p_total int)
returns json language plpgsql security definer set search_path = '' as $$
declare v_cod text; v_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Entre na sua conta para apresentar'; end if;
  loop
    v_cod := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ', 1 + floor(random() * 23)::int, 1), '') from generate_series(1, 4));
    exit when not exists (select 1 from public.gs_salas where codigo = v_cod);
  end loop;
  insert into public.gs_salas (codigo, titulo, total) values (v_cod, left(coalesce(nullif(trim(p_titulo), ''), 'Game Show'), 80), greatest(1, least(p_total, 50)))
  returning id into v_id;
  return json_build_object('id', v_id, 'codigo', v_cod);
end $$;

create or replace function public.gs_entrar(p_codigo text, p_nome text)
returns json language plpgsql security definer set search_path = '' as $$
declare v_sala public.gs_salas; v_nome text := public.nome_ok(p_nome); v_j public.gs_jogadores;
begin
  select * into v_sala from public.gs_salas where codigo = upper(trim(p_codigo)) and estado <> 'fim' and criado_em > now() - interval '12 hours';
  if v_sala.id is null then raise exception 'Código não encontrado. Confira as letras na tela.'; end if;
  if (select count(*) from public.gs_jogadores where sala_id = v_sala.id) >= 300 then raise exception 'A sala está cheia'; end if;
  if exists (select 1 from public.gs_jogadores where sala_id = v_sala.id and lower(nome) = lower(v_nome)) then raise exception 'Esse nome já está na sala. Use outro.'; end if;
  insert into public.gs_jogadores (sala_id, nome) values (v_sala.id, v_nome) returning * into v_j;
  return json_build_object('sala', v_sala.id, 'jogador', v_j.id, 'token', v_j.token, 'nome', v_j.nome);
end $$;

/** O que o celular do jogador precisa ver agora. */
create or replace function public.gs_estado(p_sala uuid, p_jogador uuid, p_token uuid)
returns json language plpgsql stable security definer set search_path = '' as $$
declare v_sala public.gs_salas; v_j public.gs_jogadores; v_r public.gs_respostas; v_pos int;
begin
  select * into v_j from public.gs_jogadores where id = p_jogador and token = p_token and sala_id = p_sala;
  if v_j.id is null then raise exception 'Jogador não encontrado'; end if;
  select * into v_sala from public.gs_salas where id = p_sala;
  select * into v_r from public.gs_respostas where sala_id = p_sala and jogador_id = p_jogador and pergunta_n = v_sala.pergunta_n;
  select count(*) + 1 into v_pos from public.gs_jogadores where sala_id = p_sala and pontos > v_j.pontos;
  return json_build_object(
    'estado', v_sala.estado, 'titulo', v_sala.titulo, 'n', v_sala.pergunta_n, 'total', v_sala.total,
    'enunciado', case when v_sala.estado <> 'espera' then v_sala.enunciado end,
    'opcoes', case when v_sala.estado <> 'espera' then v_sala.opcoes end,
    'correta', case when v_sala.estado in ('resposta', 'placar', 'fim') then v_sala.correta end,
    'referencia', case when v_sala.estado in ('resposta', 'placar', 'fim') then v_sala.referencia end,
    'segundos', v_sala.segundos,
    'restam_ms', case when v_sala.estado = 'pergunta' then greatest(0, v_sala.segundos * 1000 - (extract(epoch from now() - v_sala.pergunta_inicio) * 1000)::int) end,
    'minha', v_r.opcao, 'acertei', v_r.correta, 'ganhei', v_r.pontos,
    'pontos', v_j.pontos, 'posicao', v_pos, 'nome', v_j.nome,
    'jogadores', (select count(*) from public.gs_jogadores where sala_id = p_sala)
  );
end $$;

create or replace function public.gs_responder(p_sala uuid, p_jogador uuid, p_token uuid, p_opcao int)
returns void language plpgsql security definer set search_path = '' as $$
declare v_sala public.gs_salas; v_ms int;
begin
  if not exists (select 1 from public.gs_jogadores where id = p_jogador and token = p_token and sala_id = p_sala) then raise exception 'Jogador não encontrado'; end if;
  select * into v_sala from public.gs_salas where id = p_sala;
  if v_sala.estado <> 'pergunta' then raise exception 'Tempo esgotado'; end if;
  v_ms := (extract(epoch from now() - v_sala.pergunta_inicio) * 1000)::int;
  if v_ms > v_sala.segundos * 1000 + 1500 then raise exception 'Tempo esgotado'; end if;
  if p_opcao < 0 or p_opcao > 3 then raise exception 'Opção inválida'; end if;
  insert into public.gs_respostas (sala_id, jogador_id, pergunta_n, opcao, ms) values (p_sala, p_jogador, v_sala.pergunta_n, p_opcao, v_ms)
  on conflict do nothing;
end $$;

-- ---- funções do apresentador
create or replace function public.gs_e_anfitriao(p_sala uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.gs_salas where id = p_sala and anfitriao_id = (select auth.uid()));
$$;

create or replace function public.gs_perguntar(p_sala uuid, p_enunciado text, p_opcoes jsonb, p_segundos int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.gs_e_anfitriao(p_sala) then raise exception 'Só quem apresenta controla a sala'; end if;
  update public.gs_salas set estado = 'pergunta', pergunta_n = pergunta_n + 1, enunciado = left(p_enunciado, 400), opcoes = p_opcoes,
    correta = null, referencia = null, segundos = greatest(5, least(p_segundos, 120)), pergunta_inicio = now()
  where id = p_sala;
end $$;

create or replace function public.gs_revelar(p_sala uuid, p_correta int, p_referencia text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_sala public.gs_salas;
begin
  if not public.gs_e_anfitriao(p_sala) then raise exception 'Só quem apresenta controla a sala'; end if;
  select * into v_sala from public.gs_salas where id = p_sala;
  if v_sala.estado <> 'pergunta' then return; end if;
  -- Pontos: 500 pelo acerto + até 500 pela rapidez + 100 por acerto seguido antes deste (até 500)
  update public.gs_respostas r set correta = (r.opcao = p_correta),
    pontos = case when r.opcao = p_correta
      then 500 + greatest(0, round(500 * (1 - r.ms::numeric / (v_sala.segundos * 1000))))::int + least(500, j.sequencia * 100)
      else 0 end
  from public.gs_jogadores j
  where j.id = r.jogador_id and r.sala_id = p_sala and r.pergunta_n = v_sala.pergunta_n;
  update public.gs_jogadores j set
    pontos = j.pontos + coalesce(r.pontos, 0),
    sequencia = case when r.correta then j.sequencia + 1 else 0 end
  from public.gs_jogadores jj
  left join public.gs_respostas r on r.jogador_id = jj.id and r.sala_id = p_sala and r.pergunta_n = v_sala.pergunta_n
  where j.id = jj.id and jj.sala_id = p_sala;
  update public.gs_salas set estado = 'resposta', correta = p_correta, referencia = left(p_referencia, 120) where id = p_sala;
end $$;

create or replace function public.gs_mudar(p_sala uuid, p_estado text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.gs_e_anfitriao(p_sala) then raise exception 'Só quem apresenta controla a sala'; end if;
  if p_estado not in ('placar', 'fim', 'espera') then raise exception 'Estado inválido'; end if;
  update public.gs_salas set estado = p_estado where id = p_sala;
end $$;

/** Tela grande: jogadores, quantos responderam, como votaram e o placar. */
create or replace function public.gs_painel(p_sala uuid)
returns json language plpgsql stable security definer set search_path = '' as $$
declare v_sala public.gs_salas;
begin
  if not public.gs_e_anfitriao(p_sala) then raise exception 'Só quem apresenta vê o painel'; end if;
  select * into v_sala from public.gs_salas where id = p_sala;
  return json_build_object(
    'sala', row_to_json(v_sala),
    'jogadores', coalesce((select json_agg(json_build_object('id', id, 'nome', nome, 'pontos', pontos, 'sequencia', sequencia) order by pontos desc, criado_em)
                           from public.gs_jogadores where sala_id = p_sala), '[]'::json),
    'respostas', (select count(*) from public.gs_respostas where sala_id = p_sala and pergunta_n = v_sala.pergunta_n),
    'votos', coalesce((select json_object_agg(opcao, n) from (select opcao, count(*) n from public.gs_respostas where sala_id = p_sala and pergunta_n = v_sala.pergunta_n group by opcao) x), '{}'::json),
    'restam_ms', case when v_sala.estado = 'pergunta' then greatest(0, v_sala.segundos * 1000 - (extract(epoch from now() - v_sala.pergunta_inicio) * 1000)::int) end
  );
end $$;

revoke execute on function public.gs_criar(text, int), public.gs_entrar(text, text), public.gs_estado(uuid, uuid, uuid), public.gs_responder(uuid, uuid, uuid, int),
  public.gs_e_anfitriao(uuid), public.gs_perguntar(uuid, text, jsonb, int), public.gs_revelar(uuid, int, text), public.gs_mudar(uuid, text), public.gs_painel(uuid) from public;
grant execute on function public.gs_entrar(text, text), public.gs_estado(uuid, uuid, uuid), public.gs_responder(uuid, uuid, uuid, int) to anon, authenticated;
grant execute on function public.gs_criar(text, int), public.gs_e_anfitriao(uuid), public.gs_perguntar(uuid, text, jsonb, int), public.gs_revelar(uuid, int, text),
  public.gs_mudar(uuid, text), public.gs_painel(uuid) to authenticated;

-- Ranking aceita qualquer jogo novo (formato do nome)
alter table public.jogos_placar drop constraint if exists jogos_placar_jogo_check;
alter table public.jogos_placar add constraint jogos_placar_jogo_check check (jogo ~ '^[a-z0-9_-]{2,40}$');

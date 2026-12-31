-- =====================================================================
-- 1) Célula: um grupo do tipo "celula" (já nasce com líder, agenda, escala e interessados).
--    O site mostra só o bairro; o endereço da casa fica à parte, para quem é da célula.
-- 2) "Falar com o líder" e "Falar com o pastor" na linha privada, com aviso para quem responde.
-- =====================================================================

-- ------------------------------------------------------------ célula
alter table public.grupos drop constraint grupos_tipo_check;
alter table public.grupos add constraint grupos_tipo_check check (tipo in ('igreja', 'grupo_missionario', 'ministerio', 'celula'));
alter table public.grupos add column celula_de uuid references public.grupos (id) on delete set null;
create index grupos_celula_de_idx on public.grupos (celula_de) where celula_de is not null;

-- Célula não tem escola de cursos própria
create or replace function public.criar_escola_do_grupo() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if new.tipo = 'celula' then return new; end if;
  insert into public.trilhas (slug, titulo, categoria, descricao, grupo_id, ordem, status, demo)
  values ('escola-' || new.slug, new.nome, 'grupos',
          'Cursos e formação de ' || new.nome || '.', new.id, 100 + new.ordem, 'rascunho', new.demo)
  on conflict do nothing;
  return new;
end $$;

create table public.grupo_enderecos (
  grupo_id uuid primary key references public.grupos (id) on delete cascade,
  endereco text not null check (char_length(endereco) between 1 and 300)
);
alter table public.grupo_enderecos enable row level security;
revoke all on public.grupo_enderecos from anon;
create policy "endereco: quem é da célula lê" on public.grupo_enderecos for select to authenticated
  using (public.e_membro_do_grupo(grupo_id) or public.tem_papel('editor'));
create policy "endereco: líder ou editor cria" on public.grupo_enderecos for insert to authenticated
  with check (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor'));
create policy "endereco: líder ou editor muda" on public.grupo_enderecos for update to authenticated
  using (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor')) with check (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor'));
create policy "endereco: líder ou editor apaga" on public.grupo_enderecos for delete to authenticated
  using (public.e_lider_do_grupo(grupo_id) or public.tem_papel('editor'));

-- ------------------------------------------------- falar com o líder ou o pastor
alter table public.conversas drop constraint conversas_tipo_check;
alter table public.conversas add constraint conversas_tipo_check check (tipo in ('mensagem', 'solicitacao', 'ajuda', 'missoes', 'lider', 'pastor'));
-- Grupo apagado: a conversa fica com os pastores
alter table public.conversas add column grupo_id uuid references public.grupos (id) on delete set null;
alter table public.conversas add constraint conversas_grupo_check check (grupo_id is null or tipo = 'lider');
create index conversas_grupo_idx on public.conversas (grupo_id) where grupo_id is not null;

/** Conversa com o líder: o líder daquele grupo e os pastores. As outras seguem pode_atender. */
create function public.pode_atender_conversa(p_tipo text, p_grupo uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.pode_atender(p_tipo) or (p_tipo = 'lider' and p_grupo is not null and public.e_lider_do_grupo(p_grupo));
$$;
revoke execute on function public.pode_atender_conversa(text, uuid) from public, anon;
grant execute on function public.pode_atender_conversa(text, uuid) to authenticated;

alter policy "conversas: a pessoa ou quem atende" on public.conversas
  using (user_id = (select auth.uid()) or public.pode_atender_conversa(tipo, grupo_id));
alter policy "conversas: a pessoa abre" on public.conversas
  with check (user_id = (select auth.uid()) and status = 'aberta'
    and (grupo_id is null or exists (select 1 from public.grupos g where g.id = grupo_id and g.tipo <> 'igreja')));
alter policy "conversas: quem atende muda o estado" on public.conversas
  using (public.pode_atender_conversa(tipo, grupo_id)) with check (public.pode_atender_conversa(tipo, grupo_id));
-- Quem atende só encerra ou reabre: não troca a pessoa, o grupo nem o tipo
revoke update on public.conversas from anon, authenticated;
grant update (status) on public.conversas to authenticated;

alter policy "mensagens: a pessoa ou quem atende" on public.conversa_mensagens
  using (exists (select 1 from public.conversas c where c.id = conversa_id and (c.user_id = (select auth.uid()) or public.pode_atender_conversa(c.tipo, c.grupo_id))));
alter policy "mensagens: a pessoa ou quem atende escreve" on public.conversa_mensagens
  with check (autor = (select auth.uid()) and exists (
    select 1 from public.conversas c where c.id = conversa_id and (
      (not da_igreja and c.user_id = (select auth.uid()) and c.status <> 'encerrada')
      or (da_igreja and public.pode_atender_conversa(c.tipo, c.grupo_id)))));

/** Avisa os líderes do grupo; sem líder (ou sem grupo), os pastores. O aviso não leva o texto escrito pela pessoa. */
create function public.avisar_lideranca(p_grupo uuid, p_autor uuid, p_titulo text, p_texto text, p_link text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_quem uuid[];
begin
  select array_agg(gm.user_id) into v_quem from public.grupo_membros gm
  where gm.grupo_id = p_grupo and gm.funcao = 'lider' and gm.status = 'ativo' and gm.user_id is distinct from p_autor;
  if v_quem is null then
    select array_agg(distinct pu.user_id) into v_quem from public.papeis_usuarios pu where pu.papel = 'admin';
  end if;
  delete from public.avisos a where a.link = p_link and a.user_id = any (v_quem);
  insert into public.avisos (user_id, titulo, texto, link)
  select q, p_titulo, p_texto, p_link from unnest(v_quem) q where q is distinct from p_autor;
end $$;
revoke execute on function public.avisar_lideranca(uuid, uuid, text, text, text) from public, anon, authenticated;

create or replace function public.conversa_mensagem_nova() returns trigger
language plpgsql security definer set search_path to '' as $$
declare c public.conversas; v_link text;
begin
  update public.conversas set
    atualizado_em = now(),
    status = case when status = 'encerrada' then status when new.da_igreja then 'respondida' else 'aberta' end,
    nova_para_igreja = not new.da_igreja,
    nova_para_pessoa = new.da_igreja
  where id = new.conversa_id returning * into c;
  if new.da_igreja then
    v_link := '/contato/mensagens/' || c.id;
    delete from public.avisos where user_id = c.user_id and link = v_link;
    insert into public.avisos (user_id, titulo, texto, link)
    values (c.user_id, 'Você recebeu uma resposta', 'Toque para ler na sua conversa privada.', v_link);
  elsif c.tipo in ('lider', 'pastor', 'ajuda') then
    perform public.avisar_lideranca(c.grupo_id, new.autor, 'Alguém escreveu para você',
      coalesce((select g.nome || ' · ' from public.grupos g where g.id = c.grupo_id), '') || 'Toque para ler e responder.', '/painel/mensagens/' || c.id);
  end if;
  return new;
end $$;

create or replace function public.marcar_conversa_lida(p_conversa uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare c public.conversas;
begin
  select * into c from public.conversas where id = p_conversa;
  if c.id is null then return; end if;
  if c.user_id = (select auth.uid()) then
    update public.conversas set nova_para_pessoa = false where id = p_conversa;
  elsif public.pode_atender_conversa(c.tipo, c.grupo_id) then
    update public.conversas set nova_para_igreja = false where id = p_conversa;
  end if;
  update public.avisos set lido_em = now()
  where user_id = (select auth.uid()) and lido_em is null and link in ('/contato/mensagens/' || p_conversa, '/painel/mensagens/' || p_conversa);
end $$;

/** "Quero participar": o líder fica sabendo na hora. */
create function public.interesse_novo() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  perform public.avisar_lideranca(new.grupo_id, new.user_id, 'Alguém quer participar',
    (select g.nome from public.grupos g where g.id = new.grupo_id) || ' · Toque para ver o contato.', '/painel/interessados');
  return new;
end $$;
revoke execute on function public.interesse_novo() from public, anon, authenticated;
create trigger interesse_novo after insert on public.grupo_interesses for each row execute function public.interesse_novo();

/** Nome de quem escreveu ou quer participar, só para quem atende aquela conversa ou lidera aquele grupo. */
create function public.nomes_de_quem_procurou() returns table (user_id uuid, nome text)
language sql stable security definer set search_path to '' as $$
  select p.id, coalesce(nullif(p.nome, ''), nullif(p.apelido, ''), 'Sem nome') from public.perfis p
  where p.id in (
    select c.user_id from public.conversas c where public.pode_atender_conversa(c.tipo, c.grupo_id)
    union
    select i.user_id from public.grupo_interesses i where public.e_lider_do_grupo(i.grupo_id) or public.tem_papel('editor'));
$$;
revoke execute on function public.nomes_de_quem_procurou() from public, anon;
grant execute on function public.nomes_de_quem_procurou() to authenticated;

create or replace function public.lembretes_devidos(p_agora timestamptz default now())
returns table (user_id uuid, chave text, titulo text, texto text, link text)
language sql stable security definer set search_path to '' as $$
  with l as (
    -- Quem ligou os avisos no celular recebe as escalas dele; só não recebe quem desligou em Lembretes
    select a.user_id, coalesce(x.devocional, false) as devocional, x.devocional_hora, coalesce(x.cultos, false) as cultos, x.cultos_minutos,
      coalesce(x.escalas, true) as escalas, p_agora at time zone 'America/Sao_Paulo' as aqui
    from (select distinct ap.user_id from public.aparelhos ap where ap.user_id is not null) a left join public.lembretes x on x.user_id = a.user_id
  ), minha as (
    select l.user_id, l.aqui, e.id, e.data, e.hora, e.titulo, g.nome as grupo, string_agg(distinct nullif(i.funcao, ''), ', ') as funcoes
    from l join public.escala_itens i on i.user_id = l.user_id join public.escalas e on e.id = i.escala_id join public.grupos g on g.id = e.grupo_id
    where l.escalas and e.data between l.aqui::date and l.aqui::date + 1
      and not exists (select 1 from public.escala_respostas r where r.escala_id = e.id and r.user_id = l.user_id and not r.vai)
    group by l.user_id, l.aqui, e.id, g.nome
  ), hora_escala as (
    select m.*, 'vespera' as qual, (m.data - 1) + time '18:00' as quando from minha m
    union all
    select m.*, 'dia', case when m.hora is null then m.data + time '08:00' else m.data + m.hora - make_interval(mins => public.minutos_antes_escala(m.hora)) end from minha m
  )
  select l.user_id, 'devocional:' || l.aqui::date, 'Devocional do dia', 'A palavra de hoje já está pronta. Separe um momento com Deus.', '/devocional'
  from l where l.devocional and l.aqui >= l.aqui::date + l.devocional_hora and l.aqui < l.aqui::date + l.devocional_hora + interval '20 minutes'
  union all
  select l.user_id, 'evento:' || e.id || ':' || extract(epoch from e.inicio)::bigint, e.titulo,
         case when (e.inicio at time zone 'America/Sao_Paulo')::date = l.aqui::date then 'Hoje' else 'Amanhã' end
           || to_char(e.inicio at time zone 'America/Sao_Paulo', '", às" HH24"h"MI') || coalesce(' · ' || nullif(e.local, ''), ''), '/agenda/' || e.slug
  from l join public.eventos e on e.inicio - make_interval(mins => l.cultos_minutos) > p_agora - interval '20 minutes'
     and e.inicio - make_interval(mins => l.cultos_minutos) <= p_agora
  where l.cultos and public.visivel(e.status, e.publicar_em)
    and (e.visibilidade = 'publico' or exists (select 1 from public.avisos a where a.evento_id = e.id and a.user_id = l.user_id))
  union all
  select h.user_id, 'escala:' || h.id || ':' || h.qual || ':' || h.quando,
         case h.qual when 'dia' then 'Hoje' else 'Amanhã' end || ' você está na escala',
         concat_ws(' · ', coalesce(h.funcoes, h.grupo), h.titulo, to_char(h.hora, 'HH24"h"MI')), '/perfil/escalas'
  from hora_escala h where h.aqui >= h.quando and h.aqui < h.quando + interval '20 minutes'
  union all
  -- Recado novo (entrou numa escala, reunião do grupo): avisa logo, mas nunca de madrugada
  select l.user_id, 'aviso:' || a.id || ':' || extract(epoch from a.criado_em)::bigint, a.titulo, coalesce(a.texto, ''), coalesce(a.link, '/avisos')
  from l join public.avisos a on a.user_id = l.user_id
  where a.lido_em is null and a.criado_em > p_agora - interval '12 hours' and l.aqui::time between '07:00' and '22:00'
    and (((a.escala_id is not null or a.link like '/painel/escalas/%') and l.escalas) or (a.evento_id is not null and l.cultos)
      or a.link like '/painel/mensagens/%' or a.link like '/contato/mensagens/%' or a.link = '/painel/interessados');
$$;

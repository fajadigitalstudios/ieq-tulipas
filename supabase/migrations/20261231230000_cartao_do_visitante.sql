-- Cartão do visitante: quem vem ao culto deixa nome e WhatsApp, sem criar conta. Só pastores e secretaria leem. Some depois de 6 meses.
create table public.visitantes (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 2 and 80),
  telefone text not null check (telefone ~ '^[0-9]{10,13}$'),
  quer text not null check (quer in ('conhecer', 'celula', 'pastor')),
  atendido boolean not null default false,
  criado_em timestamptz not null default now()
);
create index visitantes_criado on public.visitantes (criado_em desc);
alter table public.visitantes enable row level security;
revoke all on public.visitantes from anon, authenticated;
grant select, delete on public.visitantes to authenticated;
grant update (atendido) on public.visitantes to authenticated;
create policy "visitantes: pastores e secretaria leem" on public.visitantes for select to authenticated using (public.tem_papel('secretaria'));
create policy "visitantes: pastores e secretaria marcam" on public.visitantes for update to authenticated using (public.tem_papel('secretaria')) with check (public.tem_papel('secretaria'));
create policy "visitantes: pastores e secretaria apagam" on public.visitantes for delete to authenticated using (public.tem_papel('secretaria'));

/** Recebe o cartão de quem não tem conta. O aviso para a equipe não leva nome nem telefone. */
create function public.deixar_cartao(p_nome text, p_telefone text, p_quer text) returns void
language plpgsql security definer set search_path to '' as $$
declare v_tel text := regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g');
begin
  -- shortcut: limite único para a igreja toda, trocar por limite por aparelho se alguém abusar
  if (select count(*) from public.visitantes where criado_em > now() - interval '1 day') >= 200 then
    raise exception 'Recebemos muitos cartões hoje. Fale com a equipe de boas-vindas.';
  end if;
  -- Tocar duas vezes em enviar não cria dois cartões
  if exists (select 1 from public.visitantes where telefone = v_tel and criado_em > now() - interval '1 day') then return; end if;
  insert into public.visitantes (nome, telefone, quer) values (btrim(p_nome), v_tel, p_quer);
  -- Um aviso por culto, não um por pessoa
  insert into public.avisos (user_id, titulo, texto, link)
  select distinct pu.user_id, 'Tem visitante novo', 'Toque para ver quem deixou o contato.', '/painel/visitantes'
  from public.papeis_usuarios pu
  where pu.papel in ('admin', 'secretaria')
    and not exists (select 1 from public.avisos a where a.user_id = pu.user_id and a.link = '/painel/visitantes' and a.criado_em > now() - interval '2 hours');
end $$;
revoke execute on function public.deixar_cartao(text, text, text) from public;
grant execute on function public.deixar_cartao(text, text, text) to anon, authenticated;

select cron.schedule('visitantes-antigos', '30 6 * * *', $$delete from public.visitantes where criado_em < now() - interval '6 months'$$);

update public.paginas set corpo = replace(replace(replace(corpo,
  E'\n\n## Negócios do bairro no guia',
  E'\n\n**Cartão do visitante, só se você preencher:** guardamos o seu nome, o WhatsApp e o que você gostaria, para a igreja falar com você. Só os pastores e a secretaria leem. Apagamos sozinhos depois de 6 meses, ou antes se você pedir.\n\n## Negócios do bairro no guia'),
  'e a equipe de oração lê os pedidos.',
  E'e a equipe de oração lê os pedidos.\n\nA conversa com o líder de um grupo é lida por esse líder e pelos pastores. A conversa com o pastor é lida só pelos pastores. O endereço da casa onde a célula se reúne só aparece para quem já participa dela e para a liderança. Se você marcar os dias em que não pode servir, quem monta a escala vê as datas, sem o motivo.'),
  'Versão de 29 de dezembro de 2026', 'Versão de 31 de dezembro de 2026')
where slug = 'privacidade';

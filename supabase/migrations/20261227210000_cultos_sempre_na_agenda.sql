-- Os cultos da grade (Painel > Configurações > Horários dos cultos) entram sozinhos na agenda, sempre com 3 meses de folga.
-- Só cria depois do último culto já criado: o que a secretaria mudar ou apagar não volta.
create function public.programar_cultos() returns int
language plpgsql security definer set search_path to '' as $$
declare v_ultimo date; n int;
begin
  select coalesce(max(substring(slug from '^culto-(\d{4}-\d{2}-\d{2})-\d{4}$')::date), (now() at time zone 'America/Sao_Paulo')::date)
    into v_ultimo from public.eventos;
  insert into public.eventos (slug, titulo, tipo, inicio, fim, local, status)
  select 'culto-' || d::date || '-' || replace(h ->> 'hora', ':', ''), h ->> 'nome', 'culto',
         (d::date + (h ->> 'hora')::time) at time zone 'America/Sao_Paulo', (d::date + (h ->> 'hora')::time + interval '90 minutes') at time zone 'America/Sao_Paulo', 'IEQ Tulipas', 'publicado'
  from generate_series(v_ultimo + 1, (now() at time zone 'America/Sao_Paulo')::date + 91, interval '1 day') d
  join jsonb_array_elements((select valor from public.configuracoes where chave = 'horarios')) h on (h ->> 'dia')::int = extract(dow from d)
  on conflict (slug) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.programar_cultos() from public, anon, authenticated;
select cron.schedule('programar-cultos', '0 6 * * *', 'select public.programar_cultos()');

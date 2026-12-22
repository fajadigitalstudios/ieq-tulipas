-- Guia: negócios do bairro com informação pública (Google Maps e Instagram, vistos em 22/12/2026).
-- Eles não têm a autorização do dono, e o cadastro diz isso: autorizo = false e origem_publica = true.
alter table public.empresas add column if not exists origem_publica boolean not null default false;
alter table public.empresas add column if not exists telefone text check (telefone ~ '^[0-9]{10,11}$');
alter table public.empresas drop constraint if exists empresas_autorizo_check;
alter table public.empresas add constraint empresas_autorizo_check check (autorizo or origem_publica);

-- Só a administração marca "origem pública"; senão seria um jeito de pular a autorização.
create or replace function public.empresas_origem()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not public.cuida_do_guia() then
    new.origem_publica := case when tg_op = 'UPDATE' then old.origem_publica else false end;
  end if;
  return new;
end $$;
revoke execute on function public.empresas_origem() from public, anon, authenticated;
drop trigger if exists empresas_origem on public.empresas;
create trigger empresas_origem before insert or update on public.empresas
  for each row execute function public.empresas_origem();

insert into public.empresas (user_id, nome, ramo, descricao, telefone, whatsapp, instagram, bairro, autorizo, origem_publica, status)
select a.user_id, n.nome, n.ramo, n.descricao, n.telefone, n.whatsapp, n.instagram, 'Região do Tulipas', false, true, 'publicado'
from (values
  ('Fornecedora Tulipas', 'construcao', 'Materiais de construção. R. Adelino Martins, 865.', '1145824098', null, null),
  ('Supermercado Tulipas', 'comercio', 'Supermercado. R. Ana Congani Bocalão, 41.', '11991378150', null, null),
  ('Mercado Xavier Jardim Tulipas', 'comercio', 'Mercado. R. Adelino Martins, 1711.', '1148151023', null, null),
  ('Agro Casa Nova', 'comercio', 'Rações, pesca, jardinagem e piscinas. R. Adelino Martins, 1078.', '1145819222', null, null),
  ('Papelab Papelaria e Presentes', 'comercio', 'Papelaria e presentes. R. Adelino Martins, 870, sala 10.', '11926462025', null, null),
  ('Padaria e Confeitaria Tudibão', 'alimentacao', 'Padaria e confeitaria. R. Adelino Martins, 1218.', null, null, null),
  ('Panificadora Paraná Jundiaí', 'alimentacao', 'Padaria. R. Adelino Martins, 97.', null, null, null),
  ('Área Gourmet Restaurante', 'alimentacao', 'Restaurante de comida brasileira. R. Adelino Martins, 363.', null, null, null),
  ('Caldo Grosso Restaurante', 'alimentacao', 'Restaurante self-service. Av. Rosicler Tôrres Batista, 250.', null, null, null),
  ('Doceria Bibika', 'alimentacao', 'Doceria. R. Adelino Martins, 1058.', '1140874555', null, '@doceriabibika'),
  ('011 Barber Lounge', 'beleza', 'Barbearia. R. Adelino Martins, 127.', null, null, '@011barberloungejundiai'),
  ('Auto Center Tulipas', 'automotivo', 'Mecânica para carros. R. Adelino Martins, 1055.', '1144924659', null, null),
  ('Centro automotivo Tuli-rodão', 'automotivo', 'Pneus e centro automotivo. R. Adelino Martins, 700.', '1144921289', null, null),
  ('Elite Car Reparação automotiva', 'automotivo', 'Oficina mecânica. R. Adelino Martins, 670.', '1145817506', null, null),
  ('JD Nova Geração Mecânica e Borracharia', 'automotivo', 'Mecânica e borracharia. R. Adelino Martins, 221.', null, '5511996403315', null),
  ('Drogarias Bifarma Tulipas', 'saude', 'Farmácia com entrega. R. Ana Congani Bocalão, 51.', '11953090855', null, null),
  ('Prefira Odontologia Tulipas', 'saude', 'Clínica odontológica. R. Adelino Martins, 1111.', '1148153651', null, null),
  ('Oi Bicho!', 'servicos', 'Clínica veterinária. R. Adelino Martins, 507.', '1144928037', null, null),
  ('Tuli Modas e Papelaria', 'moda', 'Roupas, armarinho e papelaria. R. Adelino Martins, 85.', '11999896967', null, null),
  ('Armazem da Moda', 'moda', 'Loja de roupa. R. Adelino Martins, 1359.', '1139641104', null, null),
  ('Brilho & Festa Tulipas', 'eventos', 'Artigos para festas. R. Adelino Martins, 1221.', '11933594811', null, null)
) as n (nome, ramo, descricao, telefone, whatsapp, instagram)
cross join (select user_id from public.papeis_usuarios where papel = 'admin' order by user_id limit 1) a
where not exists (select 1 from public.empresas e where e.nome = n.nome);

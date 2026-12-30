-- A CHOMNEQ passa de Ministérios para Grupos missionários, depois do grupo de Casais (ordem 16)
update public.grupos set tipo = 'grupo_missionario', ordem = 17 where slug = 'chomneq';

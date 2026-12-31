-- Rodar só DEPOIS que o site novo estiver no ar
insert into public.novidades (chave, titulo, texto, link, avisar) values
 ('site:2027-01-ajuda','Mural de ajuda','Precisa de carona, cesta básica ou visita? Peça aqui, ou ajude alguém.','/ajuda',false),
 ('site:2027-01-anotar','Anote a pregação','Escreva durante o culto e guarde no seu perfil.','/hoje/anotar',false),
 ('site:2027-01-aniversario','Seu aniversário na igreja','Coloque o dia e o mês no perfil para a igreja lembrar de você.','/perfil#aniversario',false),
 ('site:2027-01-sininho','O site tem novidades','Mural de ajuda, anotação da pregação e o sininho para escolher o que você quer receber.','/avisos',true)
on conflict do nothing;

-- História da Quadrangular (mundo, Brasil, São Paulo) com base em fontes públicas,
-- e textos iniciais dos pastores. Tudo continua marcado como "aguardando a igreja" (demo).

update public.historia_niveis set
  subtitulo = 'De Los Angeles para o mundo',
  introducao = $t$A Igreja do Evangelho Quadrangular nasceu do ministério da evangelista **Aimee Semple McPherson**, em Los Angeles, nos Estados Unidos. O nome vem de uma visão inspirada em Ezequiel 1: o evangelho completo, com quatro faces.

Os quatro símbolos que usamos até hoje resumem a mensagem:

- **Cruz** — Jesus Cristo, o Salvador
- **Pomba** — Jesus Cristo, o que batiza com o Espírito Santo
- **Cálice** — Jesus Cristo, o que cura
- **Coroa** — Jesus Cristo, o Rei que voltará

### Liderança

- **Aimee Semple McPherson** — fundadora, presidente de 1923 até 1944
- **Rolf K. McPherson** — filho da fundadora, liderou a igreja por 44 anos
- **Randy Remington** — presidente da Igreja Quadrangular desde 2020 (a confirmar se continua)$t$,
  fontes = '[{"titulo": "Foursquare Church — História", "url": "https://www.foursquare.org/about/history/"}, {"titulo": "Wikipedia — Foursquare Church", "url": "https://en.wikipedia.org/wiki/Foursquare_Church"}]'
where nivel = 'mundial';

update public.historia_marcos set ano = 1923, data_texto = '1º de janeiro de 1923', titulo = 'Inauguração do Angelus Temple',
  texto = 'Em Los Angeles, Aimee Semple McPherson inaugura o Angelus Temple, a primeira igreja quadrangular, que até hoje é a sede da denominação.',
  fonte = 'foursquare.org', ordem = 2
where nivel = 'mundial' and ano = 1923;

insert into public.historia_marcos (nivel, ano, data_texto, titulo, texto, fonte, ordem) values
 ('mundial', 1890, null, 'Nasce Aimee Semple McPherson', 'A futura fundadora nasce no Canadá. Ainda jovem, entrega a vida a Jesus e começa a pregar o evangelho.', 'Wikipedia', 1),
 ('mundial', 1927, null, 'A igreja ganha nome oficial', 'A obra é registrada como International Church of the Foursquare Gospel — a Igreja Internacional do Evangelho Quadrangular.', 'Wikipedia', 3),
 ('mundial', 1944, null, 'Rolf McPherson assume', 'Com a partida de Aimee, seu filho Rolf K. McPherson assume a liderança e conduz a igreja por 44 anos, levando-a a muitos países.', 'Wikipedia', 4),
 ('mundial', 2020, null, 'Randy Remington na presidência', 'Randy Remington passa a presidir a Igreja Quadrangular. (Informação de fontes públicas até 2023 — a confirmar.)', 'Wikipedia', 5);

update public.historia_niveis set
  subtitulo = 'Das tendas de lona para todo o país',
  introducao = $t$A obra quadrangular chegou ao Brasil em **1951**, com o casal de missionários norte-americanos **Harold e Mary Williams**. Harold, que tinha sido ator em Hollywood, começou com cruzadas evangelísticas em tendas de lona, no interior de São Paulo, num movimento chamado **Cruzada Nacional de Evangelização**.

As cruzadas reuniam multidões, com pregação, oração por cura e muitas conversões. Poucos anos depois, o movimento passou a se chamar **Igreja do Evangelho Quadrangular** e se espalhou por todo o país.

### Como a igreja é organizada

A Igreja Quadrangular no Brasil é dirigida pelo **Conselho Nacional de Diretores (CND)**, eleito pela Convenção Nacional de pastores. Cada estado tem sua liderança estadual, dividida em regiões e igrejas locais.

### Liderança

- **Harold e Mary Williams** — missionários fundadores no Brasil
- **Rev. Mário de Oliveira** — presidente do Conselho Nacional de Diretores, eleito em 2008 e reeleito depois (presidente nos documentos oficiais de 2024; a confirmar a gestão atual)$t$,
  fontes = '[{"titulo": "InfoEscola — Igreja do Evangelho Quadrangular", "url": "https://www.infoescola.com/religiao/igreja-do-evangelho-quadrangular-ieq"}, {"titulo": "Wikipedia — Mário de Oliveira", "url": "https://pt.wikipedia.org/wiki/M%C3%A1rio_de_Oliveira"}, {"titulo": "Circular do CND (out/2024)", "url": "https://www.sgaf.org.br/Circular/outubro2024.pdf"}]'
where nivel = 'nacional';

update public.historia_marcos set ano = 1951, data_texto = 'Novembro de 1951', titulo = 'Começo no Brasil',
  texto = 'Harold e Mary Williams começam a obra em São João da Boa Vista (SP), com a Cruzada Nacional de Evangelização.',
  fonte = 'InfoEscola; pesquisas acadêmicas', ordem = 1
where nivel = 'nacional' and ano = 1951;

insert into public.historia_marcos (nivel, ano, data_texto, titulo, texto, fonte, ordem) values
 ('nacional', 1955, 'Anos 1950', 'Nasce a Igreja do Evangelho Quadrangular', 'O movimento das cruzadas adota o nome Igreja do Evangelho Quadrangular (as fontes falam em 1954 ou 1955).', 'Pesquisas acadêmicas', 2),
 ('nacional', 2008, null, 'Mário de Oliveira na presidência do CND', 'O Rev. Mário de Oliveira é eleito presidente do Conselho Nacional de Diretores, sendo reeleito nas convenções seguintes.', 'Wikipedia; circulares do CND', 3);

update public.historia_niveis set
  subtitulo = 'O estado onde tudo começou no Brasil',
  introducao = $t$Foi em São Paulo que a obra quadrangular brasileira começou, em 1951, nas cruzadas de São João da Boa Vista. Desde então, o estado se tornou um dos maiores campos da igreja no país.

### Liderança

- **Pr. Antônio Carlos Stefan (Pr. Toninho)** — presidente estadual da Igreja Quadrangular em São Paulo. Foi superintendente em Piracicaba a partir de 2011 e assumiu a presidência estadual cerca de sete anos depois.
- **Pra. Lourdes Stefan** — coordenadora estadual de Mulheres
- **Pr. Davi Rodrigues da Silva** — presidente estadual em 2004, segundo registro da Assembleia Legislativa

_(Informações de registros públicos até 2025 — a confirmar com a igreja.)_$t$,
  fontes = '[{"titulo": "Alesp — Pastor Toninho recebe Colar de Honra ao Mérito", "url": "https://www.al.sp.gov.br/noticia/?id=495668"}, {"titulo": "Alesp — sessão de 5 de junho de 2025", "url": "https://www.al.sp.gov.br/repositorio/ementario/anexos/a9a1c66e-3604-407d-a129-4ed061993bac.htm"}]'
where nivel = 'estadual';

insert into public.historia_marcos (nivel, ano, data_texto, titulo, texto, fonte, ordem) values
 ('estadual', 1951, null, 'O começo em São João da Boa Vista', 'As primeiras cruzadas quadrangulares do Brasil acontecem no interior paulista.', 'InfoEscola', 1),
 ('estadual', 2018, 'Por volta de 2018', 'Pr. Toninho assume a presidência estadual', 'Depois de sete anos como superintendente em Piracicaba, o Pr. Antônio Carlos Stefan passa a presidir a igreja no estado.', 'Alesp', 2);

update public.historia_niveis set subtitulo = 'Jundiaí e região',
  introducao = 'Espaço reservado para a história da nossa região: superintendência, igrejas irmãs e os pastores que abriram o caminho. A igreja vai contar esta parte.'
where nivel = 'regional';

-- Pastores: textos iniciais, só com o que já sabemos (aguardando aprovação).
update public.pastores set
  bio = 'Teólogo, músico, cantor e pianista. Coach formado pela Febracis, com formação em perfil comportamental.',
  trajetoria = $t$Com o coração de pastor e as mãos de músico, o Pr. Markinhos une a profundidade da Palavra à beleza da adoração. Sua formação em teologia e em desenvolvimento humano o ajuda a olhar cada pessoa com cuidado, ajudando-a a descobrir quem ela é em Deus e a dar os próximos passos com fé.

Ao piano, no púlpito ou numa conversa, seu desejo é o mesmo: ver vidas transformadas pelo amor de Jesus.$t$
where nome = 'Pr. Markinhos Luxo';

update public.pastores set
  bio = 'Pastora e publicitária.',
  trajetoria = $t$A Pra. Milena une sensibilidade pastoral e criatividade. Como publicitária, sabe comunicar com clareza e beleza; como pastora, coloca esse dom a serviço do evangelho, para que a mensagem de Jesus chegue a cada pessoa de um jeito simples, acolhedor e verdadeiro.

Seu cuidado com as pessoas e seu olhar para os detalhes fazem da igreja um lugar onde todos se sentem em casa.$t$
where nome = 'Pra. Milena Martins';

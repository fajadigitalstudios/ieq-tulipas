-- Foto da Pra. Milena, endereço da igreja (Google Maps) e textos de visão, valores e doutrina.
-- Textos novos continuam como "aguardando validação da igreja" (demo).

update public.pastores set foto_url = '/pastor/pastora-milena.webp' where nome = 'Pra. Milena Martins';

update public.configuracoes set valor = valor || jsonb_build_object(
  'endereco', 'R. Adelino Martins, 1239 — Jardim das Tulipas',
  'cep', '13212-600',
  'lat', -23.1515036,
  'lng', -46.9655162,
  'mapa_url', 'https://www.google.com/maps/search/?api=1&query=Igreja+do+Evangelho+Quadrangular+Jardim+das+Tulipas+Jundia%C3%AD'
) where chave = 'igreja';

update public.paginas set corpo = $t$A Igreja do Evangelho Quadrangular anuncia Jesus Cristo em quatro aspectos, que formam o nosso símbolo:

- **Jesus salva** — a cruz. "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito" (João 3.16).
- **Jesus batiza com o Espírito Santo** — a pomba. "Recebereis poder, ao descer sobre vós o Espírito Santo" (Atos 1.8).
- **Jesus cura** — o cálice. "A oração da fé salvará o enfermo" (Tiago 5.15).
- **Jesus em breve voltará** — a coroa. "Esse Jesus voltará do modo como o vistes subir" (Atos 1.11).

## No que cremos

- **A Bíblia** é a Palavra de Deus, inspirada e suficiente para a fé e a vida (2 Timóteo 3.16-17).
- **Um só Deus**, eternamente Pai, Filho e Espírito Santo (Mateus 28.19).
- **Salvação pela graça**, mediante a fé em Jesus, com arrependimento e nova vida (Efésios 2.8-9).
- **Batismo nas águas**, por imersão, para quem crê (Romanos 6.4).
- **Ceia do Senhor**, em memória da morte de Jesus até que Ele venha (1 Coríntios 11.23-26).
- **Batismo no Espírito Santo** e os dons espirituais para edificar a igreja (Atos 2.4; 1 Coríntios 12).
- **Cura divina**, pela oração e pela fé no poder de Jesus (Marcos 16.18).
- **Vida santa**, separada para Deus no dia a dia (1 Pedro 1.15-16).
- **Dízimos e ofertas**, com alegria, para a obra de Deus (Malaquias 3.10; 2 Coríntios 9.7).
- **Evangelização e missões**, levando Jesus a toda criatura (Marcos 16.15).
- **A volta de Jesus** e a vida eterna com Ele (1 Tessalonicenses 4.16-17).

*Resumo com base na Declaração de Fé da Igreja do Evangelho Quadrangular — aguardando a conferência dos pastores.*$t$
where slug = 'doutrina';

update public.historia_niveis set
  subtitulo = 'Uma igreja no coração do Jardim das Tulipas',
  introducao = $t$A **IEQ Tulipas** é uma Igreja do Evangelho Quadrangular no bairro Jardim das Tulipas, em Jundiaí (SP), na **R. Adelino Martins, 1239**. Somos uma família que se reúne para adorar a Deus, aprender a Palavra e cuidar das pessoas do bairro e da cidade, sob o pastoreio do **Pr. Markinhos Luxo** e da **Pra. Milena Martins**.

## Nossa visão

Ser uma igreja onde cada pessoa encontra Jesus, cresce na fé e descobre o seu lugar para servir — uma luz no Jardim das Tulipas e em Jundiaí.

## Nossa missão

Anunciar Jesus que salva, batiza com o Espírito Santo, cura e em breve voltará; fazer discípulos e cuidar de cada família.

## Nossos valores

- **Jesus no centro** — tudo começa e termina nele.
- **A Palavra** — a Bíblia guia as nossas decisões.
- **Família** — cuidamos uns dos outros como irmãos.
- **Acolhimento** — quem chega é recebido de braços abertos.
- **Excelência no servir** — fazemos o nosso melhor para Deus.
- **Próxima geração** — investimos nas crianças, adolescentes e jovens.
- **Missões** — levamos o evangelho ao bairro, à cidade e às nações.

_Visão, missão e valores em proposta, aguardando a aprovação dos pastores. A história completa da IEQ Tulipas será contada pela igreja._$t$
where nivel = 'local';

update public.historia_niveis set
  introducao = $t$A Igreja Quadrangular está presente em Jundiaí há décadas, com várias igrejas pela cidade — como a sede na Vila Progresso, o Jundiaí-Mirim, a Vila Rio Branco e o Jardim das Tulipas.

_Espaço reservado para a história da nossa região: superintendência, igrejas irmãs e os pastores que abriram o caminho. A igreja vai contar esta parte._$t$,
  fontes = '[{"titulo": "Prefeitura de Jundiaí — 40 anos da Igreja Quadrangular (2015)", "url": "https://jundiai.sp.gov.br/noticias/2015/08/10/prefeito-celebra-40-anos-da-igreja-quadrangular/"}]'
where nivel = 'regional';

insert into public.historia_marcos (nivel, ano, data_texto, titulo, texto, fonte, ordem)
select 'regional', 2015, null, '40 anos da Quadrangular em Jundiaí', 'A Prefeitura de Jundiaí participa da celebração dos 40 anos da Igreja Quadrangular na cidade. (A confirmar com a igreja.)', 'Prefeitura de Jundiaí', 1
where not exists (select 1 from public.historia_marcos where nivel = 'regional' and ano = 2015);

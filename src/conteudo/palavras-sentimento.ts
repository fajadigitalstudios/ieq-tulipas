/**
 * "Como estou": cada sentimento tem uma palavra do dia (versículo + frase), como um horóscopo às avessas:
 * muda todo dia e só volta a repetir depois de passar por toda a lista (no mínimo 90 dias).
 * Linha = referência | marcas | palavra. Marcas: * serve para todos; a ansioso, t triste, g grato,
 * c cansado, m com medo, s sozinho, e alegre, f confuso, p perdão, d direção, n doente, r raiva,
 * D desanimado, S sobrecarregado, E esperançoso, L luto.
 * Conteúdo de exemplo, aguardando validação da igreja.
 */
const BANCO = `
Salmos 23:1-3|*|O Senhor é o seu pastor hoje também: Ele conduz, alimenta e restaura.
Salmos 46:1|*|Deus não é socorro só depois: Ele é socorro bem presente, agora.
Isaías 41:10|* m a s|Deus não manda você ser forte sozinho. Ele diz: eu te fortaleço.
Lamentações 3:22-23|*|Hoje tem misericórdia nova separada para você.
Romanos 8:28|*|Nada do que você vive hoje fica fora das mãos de Deus.
Romanos 8:38-39|*|Nenhuma situação consegue separar você do amor de Deus.
Jeremias 29:11|*|Deus tem pensamentos de paz sobre o seu futuro.
Filipenses 4:13|*|A força para hoje vem de Cristo, não de você.
Filipenses 4:19|*|Deus conhece as suas necessidades antes de você pedir.
Josué 1:9|*|Aonde você for hoje, Deus vai junto.
Salmos 121:1-2|*|Levante os olhos: o socorro vem do Senhor.
Salmos 121:7-8|*|Deus guarda a sua saída e a sua entrada.
Provérbios 3:5-6|* d f|Confie de todo o coração, e Ele endireita o caminho.
Mateus 6:33|*|Coloque Deus em primeiro lugar, e o resto encontra o lugar certo.
Mateus 11:28-30|* c S|Jesus chama os cansados para perto, não para mais cobrança.
João 14:27|* a m|A paz de Jesus não depende das circunstâncias.
João 16:33|*|Jesus não prometeu ausência de luta. Prometeu vitória.
2 Coríntios 12:9|*|A graça de Deus basta para hoje.
Hebreus 13:5|* s|Ele não vai te deixar, nem te abandonar.
Hebreus 4:16|*|Você pode chegar perto do trono de Deus com confiança.
Tiago 1:5|* d f|Peça sabedoria: Deus dá a todos sem reclamar.
1 Pedro 5:7|* a S|Lance o peso sobre Ele: Ele cuida de você.
Salmos 37:5|* d|Entregue o seu caminho a Deus e confie: Ele age.
Salmos 34:8|* e g|Prove hoje que o Senhor é bom.
Salmos 103:1-5|* g|Não esqueça nenhum dos benefícios de Deus.
Salmos 91:1-2|* m|Quem habita no esconderijo do Altíssimo descansa.
Salmos 27:1|* m|Se Deus é a sua luz, de quem você terá medo?
Salmos 62:5-8|*|Derrame o coração diante de Deus: Ele é refúgio.
Salmos 16:8|*|Com Deus à sua direita, você não será abalado.
Salmos 139:1-3|* s|Deus conhece você por inteiro, e ainda assim ama.
Isaías 40:31|* c D E|Quem espera no Senhor renova as forças.
Isaías 43:1-2|* m|Você é de Deus: as águas não vão te afogar.
Isaías 26:3|* a|Mente firme em Deus é mente guardada em paz.
Isaías 54:10|*|Os montes podem se mover. O amor de Deus, não.
Sofonias 3:17|* e s|Deus se alegra com você e canta por sua causa.
Números 6:24-26|*|Receba hoje a bênção: o Senhor te guarde e te dê paz.
Deuteronômio 31:8|* m s|O Senhor vai à sua frente.
Salmos 145:18|* s|Deus está perto de todos os que O invocam.
Salmos 118:24|* e g|Este é o dia que o Senhor fez: alegre-se nele.
Efésios 3:20|* E|Deus pode fazer muito mais do que você pede ou imagina.
Efésios 2:8-9|* p|Você é salvo pela graça, não pelo seu desempenho.
Colossenses 3:15|*|Deixe a paz de Cristo decidir no seu coração.
1 João 4:18|* m|O amor perfeito lança fora o medo.
1 João 4:19|*|Você ama porque Ele te amou primeiro.
Gálatas 6:9|* D c|Não desanime de fazer o bem: a colheita vem.
2 Timóteo 1:7|* m|Deus te deu espírito de poder, de amor e de equilíbrio.
Romanos 15:13|* E|O Deus da esperança quer encher você de alegria e paz.
Salmos 4:8|* a|Você pode deitar em paz: Ele cuida da noite.
Salmos 30:5|* t L|O choro pode durar uma noite, mas a alegria vem pela manhã.
Salmos 40:1-3|* D E|Deus ouve, tira do poço e põe um cântico novo na boca.
Salmos 86:5|* p|Deus é bom e pronto a perdoar.
Salmos 32:8|* d|Deus promete instruir e guiar você de perto.
Miquéias 7:7|* E|Olhe para o Senhor e espere: Ele ouve.
Habacuque 3:17-18|* g D|Mesmo sem fruto na figueira, dá para se alegrar em Deus.
Neemias 8:10|* e|A alegria do Senhor é a sua força.
Êxodo 14:14|* m S|O Senhor peleja por você. Fique tranquilo.
Salmos 55:22|* a S|Entregue o fardo: Ele sustenta você.
Mateus 28:20|* s|Jesus está com você todos os dias.
João 15:5|*|Ligado a Jesus, a vida dá fruto.
Romanos 5:8|* p|Deus provou o amor quando você ainda não merecia.
Salmos 73:26|* n c|Quando o corpo e o coração falham, Deus é a sua força.
Salmos 9:9-10|*|Quem conhece o nome do Senhor confia nEle.
Salmos 1:1-3|*|Quem medita na Palavra é como árvore junto a ribeiros.
Salmos 19:7-8|*|A Palavra restaura a alma e alegra o coração.
Salmos 33:18-22|*|Os olhos do Senhor estão sobre os que esperam no Seu amor.
Salmos 36:5-7|*|A bondade de Deus chega até os céus.
Salmos 57:1|* m|À sombra das asas de Deus você encontra abrigo.
Salmos 63:1-3|*|A graça de Deus é melhor que a vida.
Salmos 84:10-12|*|Um dia na presença de Deus vale mais que mil.
Salmos 89:1|* g|Cante hoje as misericórdias do Senhor.
Salmos 145:8-9|*|O Senhor é bom para todos.
Isaías 30:18|* E|O Senhor espera para ter misericórdia de você.
Isaías 49:13|* t|Deus consola o seu povo e se compadece dos aflitos.
Isaías 55:10-11|*|A Palavra de Deus não volta vazia.
João 3:16|* p|Deus amou o mundo de tal maneira, e isso inclui você.
João 10:10|*|Jesus veio para dar vida, e vida com abundância.
João 10:28-29|* m|Ninguém tira você das mãos do Pai.
Romanos 10:13|* p|Todo aquele que invocar o nome do Senhor será salvo.
2 Coríntios 3:18|*|Deus está transformando você, de glória em glória.
Efésios 6:10|* m|Fortaleça-se no Senhor e na força do Seu poder.
Filipenses 4:8|* a|Escolha pensar no que é verdadeiro, justo e bom.
1 Pedro 2:9|*|Você é propriedade de Deus, escolhido para anunciar Sua luz.
1 João 3:1|* s|Veja que grande amor: você é chamado filho de Deus.
Apocalipse 3:20|* s|Jesus está à porta e bate. Ele quer estar com você.
Salmos 138:8|* D|O Senhor vai completar o que diz respeito a você.
Salmos 18:28-29|* D|Deus acende a sua lâmpada e ilumina as suas trevas.
Salmos 71:20-21|* t E|Deus vai te fazer viver de novo e te consolar.
Filipenses 4:6-7|a|Troque a preocupação por oração com gratidão.
Mateus 6:34|a|Viva o hoje: o amanhã cuida de si mesmo.
Mateus 6:25-27|a|A preocupação não acrescenta um minuto à sua vida.
Salmos 94:19|a S|Quando os pensamentos se multiplicam, o consolo de Deus alegra a alma.
Provérbios 12:25|a D|Uma boa palavra alivia o coração pesado.
Salmos 56:3|a m|No dia em que tiver medo, confie.
Lucas 12:22-24|a|Se Deus cuida dos corvos, cuida de você.
Isaías 35:4|a m|Aos de coração aflito Deus diz: sejam fortes, não temam.
Salmos 131:1-2|a S|Acalme a alma como criança no colo da mãe.
Marcos 4:39-40|a m|Jesus ainda acalma tempestades com uma palavra.
2 Tessalonicenses 3:16|a|O Senhor da paz dá paz em todo tempo.
Salmos 46:10|a S|Aquiete-se e saiba que Ele é Deus.
Salmos 3:3-5|a m D|Deus levanta a sua cabeça e sustenta o seu sono.
Salmos 112:7|a m|Coração firme em Deus não teme más notícias.
Salmos 23:4|a m L|No vale escuro, Ele está com você.
Provérbios 16:3|a d|Consagre ao Senhor os seus planos, e eles se firmam.
Romanos 8:6|a|Mente guiada pelo Espírito é vida e paz.
Salmos 61:1-2|a S|Leve-me para a rocha que é mais alta do que eu.
Salmos 34:18|t L|Deus está perto dos que têm o coração quebrado.
Salmos 147:3|t L|Ele sara os de coração quebrado e cuida das feridas.
Mateus 5:4|t L|Os que choram serão consolados.
Salmos 42:11|t D|Por que você está abatida, ó minha alma? Espere em Deus.
Apocalipse 21:4|t L|Um dia, Deus enxugará toda lágrima.
João 11:35|t L|Jesus chorou: Ele entende a sua dor.
Salmos 56:8|t|Deus guarda cada lágrima sua.
2 Coríntios 1:3-4|t L|O Deus de toda consolação consola você.
Isaías 61:1-3|t D|Deus troca cinzas por coroa e pranto por alegria.
Salmos 126:5-6|t E|Quem semeia com lágrimas colhe com alegria.
Romanos 12:15|t s|Chore com quem chora: ninguém precisa sofrer sozinho.
Salmos 13:1-6|t D|Davi começou perguntando até quando, e terminou cantando.
João 16:20-22|t E|A tristeza de agora vai virar alegria.
Salmos 31:9-10|t n|Você pode contar a Deus quando a dor cansou até o corpo.
Isaías 53:3-4|t|Jesus carregou as nossas dores.
Salmos 6:6-9|t|O Senhor ouviu a voz do meu choro.
Jó 42:10|t E|Deus restaurou Jó depois da perda.
1 Tessalonicenses 5:16-18|g e|Em tudo dê graças: essa é a vontade de Deus para você.
Salmos 100:4-5|g e|Entre pelas portas de Deus com ação de graças.
Salmos 136:1-3|g|O amor de Deus dura para sempre.
Colossenses 3:17|g|Faça tudo agradecendo a Deus por meio de Jesus.
Tiago 1:17|g e|Todo bom presente vem do Pai das luzes.
Salmos 107:1|g|Deem graças ao Senhor, porque Ele é bom.
Salmos 9:1-2|g e|Contar as maravilhas de Deus faz o coração transbordar.
Lucas 17:15-16|g|Só um voltou para agradecer. Seja esse um hoje.
Salmos 116:12-14|g|Como retribuir ao Senhor todo o bem que Ele fez?
2 Coríntios 9:15|g|Graças a Deus pelo presente que nem dá para descrever.
Salmos 28:7|g e|O coração confia, é socorrido e salta de alegria.
Salmos 95:1-2|g e|Venha cantar ao Senhor com gratidão.
Filipenses 1:3|g s|Agradeça a Deus pelas pessoas que Ele colocou na sua vida.
Salmos 65:11|g|Deus coroa o ano com a Sua bondade.
Salmos 92:1-2|g|É bom anunciar de manhã a bondade e de noite a fidelidade.
Salmos 103:2|g|Bendiga ao Senhor, alma minha, e não esqueça.
Isaías 40:29|c S n|Deus dá força ao cansado.
Êxodo 33:14|c|A presença de Deus vai com você, e Ele dá descanso.
Marcos 6:31|c S|Jesus convida: venham descansar um pouco.
Salmos 127:2|c S|Deus dá o sono aos que Ele ama.
Hebreus 4:9-10|c|Ainda há um descanso para o povo de Deus.
1 Reis 19:5-8|c D|Deus cuidou de Elias com pão, água e sono.
Isaías 30:15|c S|No descanso e na confiança está a sua força.
Jeremias 31:25|c t|Deus satisfaz a alma cansada.
2 Coríntios 4:16|c D|Por fora a gente cansa, por dentro Deus renova a cada dia.
Salmos 62:1-2|c S|Só em Deus a alma descansa.
Salmos 34:4|m|Busquei o Senhor, e Ele me livrou dos meus temores.
Deuteronômio 31:6|m|Seja forte e corajoso: Ele não te deixa.
Isaías 41:13|m|Deus segura a sua mão e diz: não tema.
Salmos 118:6|m|O Senhor está comigo; não temerei.
Romanos 8:31|m|Se Deus é por nós, quem será contra nós?
Salmos 91:4-6|m|Debaixo das asas de Deus você está seguro.
Isaías 12:2|m E|Deus é a minha salvação: confiarei e não temerei.
Mateus 14:27|m|Jesus diz: tenham coragem, sou eu.
Salmos 20:7|m|Uns confiam em carros, nós no nome do Senhor.
2 Reis 6:16-17|m|Os que estão com você são mais do que os que estão contra.
Salmos 27:13-14|m E D|Espere no Senhor e anime-se.
Provérbios 29:25|m|Confiar no Senhor livra da armadilha do medo.
Lucas 12:32|m|Não tema, pequeno rebanho: o Pai se agrada de você.
Salmos 68:5-6|s|Deus põe o solitário em família.
Isaías 49:15-16|s|Mesmo que alguém esqueça, Deus não esquece você.
João 14:18|s|Jesus não deixa você órfão.
Salmos 27:10|s|Ainda que pai e mãe abandonem, o Senhor acolhe.
Eclesiastes 4:9-10|s|Dois são melhores que um: procure companhia.
Salmos 25:16-17|s t|Volta-te para mim, Senhor: estou só e aflito.
Hebreus 10:24-25|s|Não deixe de se reunir com a igreja.
João 15:15|s|Jesus chama você de amigo.
Gênesis 28:15|s|Deus está com você e te guarda por onde for.
Salmos 139:7-10|s|Não há lugar onde Deus não esteja com você.
Filipenses 4:4|e|Alegre-se no Senhor sempre.
Salmos 16:11|e|Na presença de Deus há plenitude de alegria.
Salmos 126:2-3|e g|O Senhor fez grandes coisas, e por isso estamos alegres.
Lucas 15:10|e|Há alegria no céu por um pecador que se arrepende.
João 15:11|e|Jesus quer a alegria dEle completa em você.
Romanos 14:17|e|O Reino é justiça, paz e alegria no Espírito.
Salmos 98:4|e|Celebre ao Senhor com júbilo.
Provérbios 17:22|e n|Coração alegre é bom remédio.
Salmos 32:11|e|Alegre-se no Senhor e cante.
Isaías 61:10|e|Deus vestiu você de salvação: transborde.
Atos 2:46-47|e s|Comunhão com alegria e simplicidade de coração.
1 Coríntios 14:33|f|Deus não é Deus de confusão, mas de paz.
Salmos 119:105|f d|A Palavra é lâmpada para os seus pés.
Isaías 30:21|f d|Você vai ouvir: este é o caminho, ande nele.
Isaías 55:8-9|f|Os caminhos de Deus são mais altos que os nossos.
Provérbios 2:6|f d|É o Senhor quem dá sabedoria.
João 8:12|f d|Quem segue Jesus não anda em trevas.
Salmos 25:4-5|f d|Mostra-me os Teus caminhos, Senhor.
Jeremias 33:3|f d|Clame, e Deus responde e mostra coisas grandes.
Colossenses 1:9|f d|Peça para ser cheio do conhecimento da vontade de Deus.
Provérbios 4:25-27|f d|Olhe para a frente e pense bem no caminho.
Salmos 143:8|f d|Faz-me ouvir de manhã a Tua bondade.
1 João 1:9|p|Confesse: Ele é fiel e justo para perdoar.
Salmos 103:10-12|p|Como o oriente está longe do ocidente, assim Ele afasta as culpas.
Isaías 1:18|p|Ainda que vermelhos como escarlate, ficarão brancos como a neve.
Miquéias 7:18-19|p|Deus lança os pecados nas profundezas do mar.
Salmos 51:10-12|p|Cria em mim um coração puro, ó Deus.
Romanos 8:1|p|Não há condenação para quem está em Cristo.
Lucas 15:20-24|p|O Pai corre ao encontro de quem volta.
Atos 3:19|p|Arrependa-se, e virão tempos de refrigério.
Salmos 32:1-5|p|Feliz quem tem a culpa perdoada.
Efésios 1:7|p|Em Jesus há perdão completo.
Hebreus 8:12|p|Deus não se lembra mais dos pecados perdoados.
Isaías 43:25|p|Deus apaga as suas transgressões por amor de Si mesmo.
2 Coríntios 5:17|p E|Em Cristo, você é nova criação.
Lucas 7:47-48|p|Quem é muito perdoado ama muito.
Salmos 37:23-24|d|O Senhor firma os passos de quem anda com Ele.
Provérbios 16:9|d|O coração planeja, mas o Senhor dirige os passos.
Isaías 58:11|d c|O Senhor te guiará continuamente.
João 10:27|d|As ovelhas ouvem a voz do Pastor.
Salmos 48:14|d|Deus será o nosso guia até o fim.
Romanos 12:2|d f|Renove a mente para entender a vontade de Deus.
Provérbios 11:14|d f|Na multidão de conselheiros há segurança.
Isaías 42:16|d f|Deus guia por caminhos que você não conhecia.
Atos 16:6-10|d|Às vezes Deus fecha uma porta para abrir outra.
Êxodo 15:26|n|Eu sou o Senhor que te sara.
Tiago 5:14-15|n|Peça oração à igreja: a oração da fé salva o doente.
Jeremias 17:14|n|Cura-me, Senhor, e serei curado.
Salmos 103:3|n p|Ele perdoa e sara.
Isaías 53:5|n p|Pelas feridas de Jesus fomos sarados.
Mateus 8:16-17|n|Jesus curou todos os que estavam doentes.
Salmos 41:3|n|O Senhor sustenta no leito da enfermidade.
Jeremias 30:17|n|Deus promete restaurar a saúde e sarar as feridas.
3 João 1:2|n|Que você tenha saúde, assim como vai bem a sua alma.
Marcos 5:34|n E|A tua fé te salvou: vai em paz.
Salmos 107:19-20|n|Deus enviou a Sua palavra e os sarou.
Provérbios 4:20-22|n|A Palavra é saúde para todo o corpo.
Efésios 4:26-27|r|Dá para sentir raiva sem pecar: não durma com ela.
Efésios 4:31-32|r p|Troque a amargura por bondade e perdão.
Tiago 1:19-20|r|Pronto para ouvir, tardio para falar e tardio para se irar.
Provérbios 15:1|r|A resposta branda desvia o furor.
Provérbios 16:32|r|Quem controla o próprio espírito é mais forte que um guerreiro.
Romanos 12:19-21|r|Deixe a justiça com Deus e vença o mal com o bem.
Mateus 5:43-45|r|Ore por quem feriu você.
Colossenses 3:12-13|r p|Suportem-se e perdoem como o Senhor perdoou.
Provérbios 19:11|r|É honroso passar por cima de uma ofensa.
Salmos 37:7-8|r a|Deixe a ira e não se irrite: isso só leva ao mal.
Mateus 18:21-22|r p|Perdoar setenta vezes sete.
Gálatas 5:22-23|r|O fruto do Espírito inclui paciência e domínio próprio.
Provérbios 14:29|r|Quem é paciente tem grande entendimento.
Josué 1:5|D|Como Deus esteve com Moisés, Ele está com você.
Filipenses 1:6|D E|Quem começou a boa obra em você vai completá-la.
Hebreus 12:1-3|D c|Corra olhando para Jesus, para não desanimar.
2 Coríntios 4:8-9|D|Atribulados, mas não arrasados.
Isaías 43:18-19|D E|Deus está fazendo uma coisa nova.
Lucas 5:4-6|D|Na palavra de Jesus, lance a rede de novo.
Zacarias 4:6|D S|Não por força, nem por poder, mas pelo Espírito.
Ageu 2:4|D|Sejam fortes e trabalhem: Eu estou com vocês.
1 Coríntios 15:58|D|O seu trabalho no Senhor não é em vão.
Salmos 68:19|S|Deus leva as nossas cargas dia após dia.
Êxodo 18:17-18|S|Moisés aprendeu: não dá para carregar tudo sozinho.
Gálatas 6:2|S s|Levem as cargas uns dos outros.
Lucas 10:41-42|S a|Marta, Marta: só uma coisa é necessária.
Mateus 6:31-32|S a|O Pai sabe do que você precisa.
Salmos 18:1-2|S m|O Senhor é a minha rocha e o meu libertador.
Salmos 81:6|S|Deus tira a carga dos seus ombros.
2 Coríntios 4:17-18|S D|A aflição leve e passageira produz uma glória que não passa.
Salmos 142:3|S|Quando o espírito desfalece, Deus conhece o caminho.
Hebreus 11:1|E|A fé é a certeza do que se espera.
Romanos 5:3-5|E|A esperança não decepciona.
Salmos 130:5|E|Espero no Senhor e na Sua palavra.
Hebreus 6:19|E|A esperança é âncora firme da alma.
Lamentações 3:24-26|E|O Senhor é a minha porção: nEle espero.
Isaías 40:8|E|A Palavra de Deus permanece para sempre.
1 Pedro 1:3|E|Uma esperança viva, pela ressurreição de Jesus.
Romanos 4:20-21|E|Abraão creu que Deus era poderoso para cumprir.
Salmos 37:4|E|Deleite-se no Senhor, e Ele concederá os desejos do seu coração.
Joel 2:25-26|E D|Deus restitui os anos que pareciam perdidos.
1 Tessalonicenses 4:13-14|L|Não sofremos como quem não tem esperança.
João 11:25-26|L|Jesus é a ressurreição e a vida.
João 14:1-3|L|Na casa do Pai há muitas moradas.
Salmos 116:15|L|A vida dos que são de Deus é preciosa aos olhos dEle.
1 Coríntios 15:54-57|L E|A morte foi tragada pela vitória.
Isaías 25:8|L|Deus enxugará as lágrimas de todos os rostos.
2 Samuel 12:22-23|L|Davi encontrou forças para levantar depois da perda.
Romanos 14:8|L|Vivendo ou morrendo, somos do Senhor.
Eclesiastes 3:1-4|L t|Há tempo de chorar e tempo de rir.
Filipenses 1:21-23|L|Partir e estar com Cristo é muito melhor.
`;

export type Palavra = { referencia: string; palavra: string };

const MARCAS: Record<string, string> = {
  a: "ansioso", t: "triste", g: "grato", c: "cansado", m: "com-medo", s: "sozinho", e: "alegre", f: "confuso",
  p: "precisando-de-perdao", d: "buscando-direcao", n: "doente", r: "com-raiva", D: "desanimado", S: "sobrecarregado", E: "esperancoso", L: "em-luto",
};

const LINHAS = BANCO.trim()
  .split("\n")
  .map((l) => {
    const [referencia, marcas, palavra] = l.split("|");
    return { referencia: referencia.trim(), marcas: marcas.trim().split(/\s+/), palavra: palavra.trim() };
  });

/** Embaralha sempre do mesmo jeito para o mesmo sentimento (a ordem não muda de um dia para o outro). */
function embaralhar<T>(lista: T[], semente: string): T[] {
  let h = 2166136261;
  for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [...lista];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Lista do sentimento: as palavras próprias dele espalhadas entre as que servem para todos. */
export function palavrasDoSentimento(slug: string): Palavra[] {
  const proprias = embaralhar(LINHAS.filter((l) => l.marcas.some((m) => MARCAS[m] === slug)), slug);
  const gerais = embaralhar(LINHAS.filter((l) => l.marcas.includes("*") && !proprias.includes(l)), `${slug}-geral`);
  const passo = Math.max(1, Math.round((proprias.length + gerais.length) / Math.max(1, proprias.length)));
  const lista: Palavra[] = [];
  let p = 0;
  let g = 0;
  while (p < proprias.length || g < gerais.length) {
    if (p < proprias.length && (lista.length % passo === 0 || g >= gerais.length)) lista.push(proprias[p++]);
    else lista.push(gerais[g++]);
  }
  return lista.map(({ referencia, palavra }) => ({ referencia, palavra }));
}

const PERGUNTAS = [
  "O que Deus está falando com você através deste versículo hoje?",
  "Que passo prático você pode dar hoje a partir desta palavra?",
  "Por quem você pode orar hoje usando esta mesma palavra?",
  "O que você precisa entregar a Deus antes de dormir hoje?",
  "Que promessa deste texto você quer guardar no coração?",
  "Quando você já viu Deus agir assim na sua vida?",
  "Que pensamento errado esta palavra desmonta em você?",
];

/** Número do dia (conta a partir de 1º/01/2026), para girar o conteúdo. */
export function numeroDoDia(data: string) {
  const [a, m, d] = data.split("-").map(Number);
  return Math.floor((Date.UTC(a, m - 1, d) - Date.UTC(2026, 0, 1)) / 86400000);
}

const resto = (n: number, m: number) => ((n % m) + m) % m;

/** A palavra de hoje para o sentimento: só repete depois de percorrer a lista inteira. */
export function palavraDoDia(slug: string, data: string, perguntaPropria: string) {
  const lista = palavrasDoSentimento(slug);
  const n = numeroDoDia(data);
  const perguntas = [perguntaPropria, ...PERGUNTAS];
  return { ...lista[resto(n, lista.length)], pergunta: perguntas[resto(n, perguntas.length)], ciclo: lista.length };
}

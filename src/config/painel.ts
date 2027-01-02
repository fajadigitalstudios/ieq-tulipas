import { ESTILOS_KARAOKE } from "@/lib/karaoke";
import { ESTILOS_CULTO } from "@/lib/estilos-culto";

/**
 * Tudo que o painel consegue editar. Cada entrada vira uma tela de lista + formulário.
 * Para liberar uma tabela nova no painel, basta acrescentar uma entrada aqui.
 */

export type TipoCampo =
  | "texto"
  | "textoLongo" // aceita ## títulos, - listas, **negrito**
  | "numero"
  | "booleano"
  | "selecao"
  | "data"
  | "dataHora" // horário de Brasília
  | "lista" // uma linha por item (text[])
  | "listaJson" // uma linha por item (jsonb array)
  | "tags" // separado por vírgula (text[])
  | "imagem" // URL + envio de arquivo
  | "arquivo" // link + envio de PDF, Office ou foto
  | "relacao" // escolhe um item de outra tabela
  | "relacaoMulti" // marca vários itens de outra tabela (uuid[])
  | "slug"
  | "youtube" // cola o link, guarda só o código
  | "opcaoCerta"; // número da alternativa certa (1 = primeira), salvo como índice 0

export type Campo = {
  nome: string;
  rotulo: string;
  tipo: TipoCampo;
  obrigatorio?: boolean;
  ajuda?: string;
  /** Fotos: tamanho ideal para enviar (aparece em destaque no formulário). */
  tamanho?: string;
  /** Seleção em botões, sem abrir lista. */
  pilulas?: boolean;
  /** Altura do texto longo. */
  linhas?: number;
  opcoes?: [string, string][];
  relacao?: { tabela: string; colunas: string; rotulo: (r: Record<string, unknown>) => string; ordem?: string };
  padrao?: string | number | boolean;
  /** Não aparece ao editar (ex.: chave natural). */
  soAoCriar?: boolean;
};

export type Filho = { entidade: string; fk: string; rotulo: string };

/** "Novo curso", "Nova aula". */
export const novoItem = (singular: string) => `${singular !== "dia" && /(a|ão|dade|série|playlist)$/.test(singular) ? "Nova" : "Novo"} ${singular}`;

export type Entidade = {
  slug: string;
  tabela: string;
  nome: string;
  singular: string;
  grupo: string;
  descricao?: string;
  chave?: string[];
  titulo: string;
  subtitulo?: string;
  ordem: { coluna: string; asc?: boolean };
  campos: Campo[];
  filhos?: Filho[];
  /** Só aparece dentro do item pai, não na lista principal. */
  oculta?: boolean;
  somenteAdmin?: boolean;
  podeCriar?: boolean;
  podeApagar?: boolean;
  /** Link para ver no site. */
  verNoSite?: (r: Record<string, unknown>) => string | null;
  /** Colunas que o banco esconde e precisam ser lidas por função. */
  leituraEspecial?: "aula" | "quizPergunta";
};

// ---------------------------------------------------------------- campos comuns
const status: Campo = {
  nome: "status",
  rotulo: "Situação",
  tipo: "selecao",
  padrao: "rascunho",
  opcoes: [
    ["rascunho", "Rascunho (só a equipe vê)"],
    ["publicado", "Publicado"],
    ["agendado", "Agendado (publica na data abaixo)"],
    ["arquivado", "Arquivado"],
  ],
};
const publicarEm: Campo = { nome: "publicar_em", rotulo: "Publicar só a partir de", tipo: "dataHora", ajuda: "Vazio = aparece no site assim que você publicar." };
const demo: Campo = { nome: "demo", rotulo: "Conteúdo de demonstração", tipo: "booleano", ajuda: "Mostra a faixa amarela “aguardando validação”. Desmarque quando o texto for oficial." };
const ordem: Campo = { nome: "ordem", rotulo: "Ordem", tipo: "numero", padrao: 0, ajuda: "Menor aparece primeiro." };
const slug: Campo = { nome: "slug", rotulo: "Endereço da página", tipo: "slug", ajuda: "Parte final do link. Deixe vazio: o site cria pelo título." };
const midiaProvedor: Campo = {
  nome: "midia_provedor",
  rotulo: "Onde está o vídeo/áudio",
  tipo: "selecao",
  opcoes: [["", "—"], ["youtube", "YouTube"], ["vimeo", "Vimeo"], ["spotify", "Spotify"], ["arquivo", "Arquivo"], ["outro", "Outro"]],
};
const midiaId: Campo = { nome: "midia_id", rotulo: "Link do vídeo no YouTube", tipo: "texto", ajuda: "Cole o link inteiro. Vale vídeo de qualquer canal." };
const midiaUrl: Campo = { nome: "midia_url", rotulo: "Link do arquivo (se não for YouTube)", tipo: "texto" };

const rel = (tabela: string, colunas = "id, titulo", rotulo = (r: Record<string, unknown>) => String(r.titulo ?? r.nome ?? r.id), ordemRel?: string): Campo["relacao"] => ({ tabela, colunas, rotulo, ordem: ordemRel });

const diasSemana: [string, string][] = [["", "—"], ["0", "Domingo"], ["1", "Segunda"], ["2", "Terça"], ["3", "Quarta"], ["4", "Quinta"], ["5", "Sexta"], ["6", "Sábado"]];

/** Campos que quase ninguém usa no dia a dia: ficam recolhidos em "Mais opções". Obrigatório nunca fica escondido. */
const AVANCADOS_GERAIS = new Set(["slug", "publicar_em", "demo", "ordem"]);
const AVANCADOS: Record<string, string[]> = {
  pastores: ["trajetoria", "instagram"],
  marcos: ["fonte", "data_texto"],
  grupos: ["tipo", "celula_de", "historia", "atividades", "interesses", "cor", "icone"],
  lideres: ["instagram"],
  eventos: ["fim", "imagem_url", "vagas", "inscricao_aberta", "link_online", "ao_vivo_url", "gravacao_url", "grupo_id", "visibilidade", "grupos_visiveis"],
  devocionais: ["frase_autor", "capa_url", "pregacao_id"],
  pregacoes: ["serie_id", "grupo_id", "pontos", "temas", "midia_url", "orientacao", "duracao_seg", "transcricao"],
  galerias: ["evento_id", "grupo_id", "video_url", "drive_pasta_url", "album_url"],
  playlists: ["cor", "icone", "tema"],
  musicas: ["url", "duracao_seg"],
  cursos: ["subtitulo", "formato", "categoria_comunidade", "carga_horaria_min", "pre_requisitos", "criterio_conclusao", "emite_comprovante", "destaque_home"],
  aulas: ["midia_url", "duracao_seg", "referencias", "atividade"],
  planos: ["livro", "tema"],
  kids: ["midia_url"],
  louvores: ["cifra", "autorizacao"],
};
export const ehAvancado = (e: Entidade, c: Campo) => !c.obrigatorio && (AVANCADOS_GERAIS.has(c.nome) || !!AVANCADOS[e.slug]?.includes(c.nome));

export const TIPOS_ATIVIDADE: [string, string][] = [["aula", "Aula"], ["atividade", "Atividade"], ["brincadeira", "Brincadeira"], ["ensaio", "Ensaio"], ["outro", "Outro"]];

// ---------------------------------------------------------------- entidades
export const entidades: Entidade[] = [
  // ---------- Site
  {
    slug: "paginas",
    tabela: "paginas",
    nome: "Páginas de texto",
    singular: "página",
    grupo: "Site",
    descricao: "Sou novo, Hoje (QR Code), Contato, Doutrina.",
    titulo: "titulo",
    subtitulo: "slug",
    ordem: { coluna: "slug", asc: true },
    verNoSite: (r) => ({ "sou-novo": "/sou-novo", hoje: "/hoje", contato: "/contato", doutrina: "/igreja/doutrina" } as Record<string, string>)[String(r.slug)] ?? null,
    campos: [
      { ...slug, obrigatorio: true },
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "resumo", rotulo: "Resumo", tipo: "texto" },
      { nome: "corpo", rotulo: "Texto", tipo: "textoLongo" },
      status,
      publicarEm,
      demo,
    ],
  },

  // ---------- Igreja
  {
    slug: "pastores",
    tabela: "pastores",
    nome: "Pastores",
    singular: "pastor",
    grupo: "Igreja",
    titulo: "nome",
    subtitulo: "funcao",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: () => "/igreja/pastores",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "funcao", rotulo: "Função", tipo: "texto", obrigatorio: true, ajuda: "Ex.: Pastor presidente, Pastora, Pastor auxiliar." },
      { nome: "foto_url", rotulo: "Foto", tipo: "imagem", tamanho: "1000 × 1000 px, quadrada", ajuda: "Só publique com autorização da pessoa." },
      { nome: "bio", rotulo: "Bio", tipo: "textoLongo" },
      { nome: "trajetoria", rotulo: "Trajetória", tipo: "textoLongo" },
      { nome: "instagram", rotulo: "Link do Instagram", tipo: "texto" },
      ordem,
      status,
      demo,
    ],
  },
  {
    slug: "anuario",
    tabela: "anuario",
    nome: "Nossos líderes (anuário)",
    singular: "líder",
    grupo: "Igreja",
    descricao: "Foto, nome, cargos e uma frase de cada líder. Os pastores já aparecem na primeira página.",
    titulo: "nome",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: () => "/igreja/lideres",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "foto_url", rotulo: "Foto", tipo: "imagem", tamanho: "800 × 1000 px, em pé (4:5)", ajuda: "Só publique com autorização da pessoa." },
      { nome: "cargos", rotulo: "Cargos (até 5, um por linha)", tipo: "lista", ajuda: "Ex.: Líder dos jovens" },
      { nome: "frase", rotulo: "Apelido ou frase (uma linha, até 80 letras)", tipo: "texto", ajuda: "Como nos anuários: um apelido, um bordão ou um versículo curto." },
      ordem,
      status,
    ],
  },
  {
    slug: "historia",
    tabela: "historia_niveis",
    nome: "História (5 níveis)",
    singular: "nível da história",
    grupo: "Igreja",
    chave: ["nivel"],
    titulo: "titulo",
    subtitulo: "subtitulo",
    ordem: { coluna: "ordem", asc: true },
    podeCriar: false,
    podeApagar: false,
    verNoSite: (r) => `/igreja/historia/${r.nivel}`,
    filhos: [{ entidade: "marcos", fk: "nivel", rotulo: "Marcos (linha do tempo)" }],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "subtitulo", rotulo: "Subtítulo", tipo: "texto" },
      { nome: "introducao", rotulo: "Texto", tipo: "textoLongo" },
      { nome: "capa_url", rotulo: "Imagem de capa", tipo: "imagem", tamanho: "1600 × 900 px, deitada (16:9)" },
      ordem,
      status,
      demo,
    ],
  },
  {
    slug: "marcos",
    tabela: "historia_marcos",
    nome: "Marcos da história",
    singular: "marco",
    grupo: "Igreja",
    oculta: true,
    titulo: "titulo",
    subtitulo: "ano",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      {
        nome: "nivel",
        rotulo: "Nível",
        tipo: "selecao",
        obrigatorio: true,
        opcoes: [["local", "Local"], ["regional", "Regional"], ["estadual", "Estadual"], ["nacional", "Nacional"], ["mundial", "Mundial"]],
      },
      { nome: "ano", rotulo: "Ano", tipo: "numero" },
      { nome: "data_texto", rotulo: "Data por extenso (opcional)", tipo: "texto", ajuda: "Ex.: “Março de 1998”. Se vazio, mostra o ano." },
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "texto", rotulo: "Texto", tipo: "textoLongo" },
      { nome: "fonte", rotulo: "Fonte", tipo: "texto" },
      { nome: "foto_url", rotulo: "Foto", tipo: "imagem", tamanho: "1200 × 900 px, deitada (4:3)" },
      ordem,
    ],
  },
  {
    slug: "grupos",
    tabela: "grupos",
    nome: "Grupos e ministérios",
    singular: "grupo",
    grupo: "Igreja",
    titulo: "nome",
    subtitulo: "proposito",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: (r) => `/igreja/grupos/${r.slug}`,
    filhos: [{ entidade: "lideres", fk: "grupo_id", rotulo: "Líder, subdiretoria e membros" }],
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "tipo", rotulo: "Tipo", tipo: "selecao", opcoes: [["igreja", "A igreja (geral)"], ["grupo_missionario", "Grupo missionário"], ["ministerio", "Ministério"], ["celula", "Célula"]], padrao: "ministerio" },
      { nome: "celula_de", rotulo: "Se for célula: de qual grupo ela é", tipo: "relacao", relacao: rel("grupos", "id, nome", undefined, "ordem"), ajuda: "Vazio = célula da igreja toda." },
      { nome: "proposito", rotulo: "Propósito (uma frase)", tipo: "texto" },
      { nome: "historia", rotulo: "Sobre o grupo", tipo: "textoLongo" },
      { nome: "atividades", rotulo: "O que fazemos (uma por linha)", tipo: "lista" },
      { nome: "dia_semana", rotulo: "Dia do encontro", tipo: "selecao", opcoes: diasSemana },
      { nome: "horario", rotulo: "Horário", tipo: "texto", ajuda: "Ex.: 19h30" },
      { nome: "local", rotulo: "Local", tipo: "texto", ajuda: "Todo mundo vê. Em célula, escreva só o bairro: o endereço da casa fica na página do líder, para quem é da célula." },
      { nome: "publico", rotulo: "Público", tipo: "tags", ajuda: "Separado por vírgula: mulheres, casais, jovens, adolescentes, criancas, todos" },
      { nome: "interesses", rotulo: "Interesses", tipo: "tags" },
      { nome: "foto_url", rotulo: "Foto de capa", tipo: "imagem", tamanho: "1920 × 1080 px, deitada (16:9)", ajuda: "Aparece no topo da página do grupo." },
      { nome: "instagram", rotulo: "Instagram do grupo", tipo: "texto", ajuda: "Link do perfil, ex.: https://www.instagram.com/..." },
      { nome: "cor", rotulo: "Cor", tipo: "selecao", opcoes: [["vermelho", "Vermelho"], ["amarelo", "Amarelo"], ["azul", "Azul"], ["roxo", "Roxo"]] },
      { nome: "icone", rotulo: "Ícone", tipo: "selecao", opcoes: [["igreja", "Igreja"], ["ola", "Mão acenando"], ["estrela", "Estrela"], ["sorriso", "Sorriso"], ["brilho", "Brilho"], ["chama", "Chama"], ["pessoas", "Pessoas"], ["tulipa", "Tulipa"], ["aliancas", "Alianças"], ["musica", "Música"], ["camera", "Câmera"], ["som", "Som"], ["maos", "Mãos"], ["coracao", "Coração"], ["casa", "Casa"], ["ondas", "Águas"], ["biblia", "Bíblia"], ["pomba", "Pomba"], ["trofeu", "Troféu"], ["globo", "Globo"], ["danca", "Dança"], ["livro", "Livro"]] },
      ordem,
      { ...status, ajuda: "Rascunho = escondido do site (por exemplo, grupo sem líder no momento)." },
      demo,
    ],
  },
  {
    slug: "lideres",
    tabela: "grupo_lideres",
    nome: "Pessoas do grupo",
    singular: "pessoa",
    grupo: "Igreja",
    oculta: true,
    titulo: "nome",
    subtitulo: "funcao",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "grupo_id", rotulo: "Grupo", tipo: "relacao", obrigatorio: true, relacao: rel("grupos", "id, nome", undefined, "ordem") },
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "papel", rotulo: "Aparece como", tipo: "selecao", padrao: "lider", opcoes: [["lider", "Líder (perfil em destaque)"], ["subdiretoria", "Subdiretoria"], ["membro", "Membro do grupo"]] },
      { nome: "funcao", rotulo: "Função", tipo: "texto", ajuda: "Ex.: Líder, Vice-líder, Secretária, Tesoureiro" },
      { nome: "foto_url", rotulo: "Foto", tipo: "imagem", tamanho: "800 × 800 px, quadrada, com o rosto no centro" },
      { nome: "bio", rotulo: "Sobre a pessoa", tipo: "textoLongo", ajuda: "Aparece no perfil do líder. Publique só com a autorização da pessoa." },
      { nome: "instagram", rotulo: "Instagram (link)", tipo: "texto" },
      { nome: "autorizado", rotulo: "Autorizou aparecer no site", tipo: "booleano", ajuda: "Sem isso, a pessoa não aparece para o público. Para menores de idade, a autorização é dos pais." },
      ordem,
    ],
  },

  // ---------- Agenda
  {
    slug: "eventos",
    tabela: "eventos",
    nome: "Agenda (cultos e eventos)",
    singular: "evento",
    grupo: "Agenda",
    titulo: "titulo",
    subtitulo: "inicio",
    ordem: { coluna: "inicio", asc: false },
    verNoSite: (r) => `/agenda/${r.slug}`,
    campos: [
      { nome: "instagram_url", rotulo: "Link do post no Instagram", tipo: "texto" },
      { nome: "arte_url", rotulo: "Arte (a mesma do Instagram)", tipo: "imagem", tamanho: "1080 × 1350 px, em pé" },
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "inicio", rotulo: "Começa", tipo: "dataHora", obrigatorio: true },
      { nome: "local", rotulo: "Local", tipo: "texto", padrao: "IEQ Tulipas" },
      { nome: "endereco", rotulo: "Endereço (quando for em outro lugar)", tipo: "texto", ajuda: "Rua, número, bairro e cidade. Ex.: evento regional em outra igreja." },
      { nome: "descricao", rotulo: "Descrição", tipo: "textoLongo", linhas: 6, ajuda: "Tema, quem vai pregar, para quem é." },
      slug,
      {
        nome: "tipo",
        rotulo: "O que é?",
        pilulas: true,
        tipo: "selecao",
        padrao: "culto",
        opcoes: [["culto", "Culto"], ["encontro", "Encontro"], ["acao_social", "Ação social"], ["oficina", "Oficina"], ["lancamento_curso", "Lançamento de curso"], ["estreia", "Estreia"], ["outro", "Outro"]],
      },
      { nome: "fim", rotulo: "Termina", tipo: "dataHora" },
      { nome: "imagem_url", rotulo: "Imagem de fundo (opcional)", tipo: "imagem", tamanho: "1600 × 900 px, deitada (16:9)" },
      { nome: "vagas", rotulo: "Vagas", tipo: "numero", ajuda: "Vazio = sem inscrição." },
      { nome: "inscricao_aberta", rotulo: "Inscrições abertas", tipo: "booleano" },
      { nome: "link_online", rotulo: "Link online (reunião)", tipo: "texto" },
      { nome: "ao_vivo_url", rotulo: "Link da transmissão ao vivo", tipo: "texto" },
      { nome: "gravacao_url", rotulo: "Link da gravação", tipo: "texto" },
      { nome: "grupo_id", rotulo: "Grupo responsável", tipo: "relacao", relacao: rel("grupos", "id, nome", undefined, "ordem") },
      {
        nome: "visibilidade",
        rotulo: "Quem vê este evento",
        tipo: "selecao",
        padrao: "publico",
        opcoes: [
          ["publico", "Igreja inteira (aparece na agenda do site)"],
          ["grupos", "Só os grupos marcados abaixo (recebem aviso)"],
          ["interno", "Interno: só secretaria, pastores, super admin e líderes"],
        ],
        ajuda: "Interno serve para reservar a data da igreja e ter o controle da agenda, sem divulgar.",
      },
      { nome: "grupos_visiveis", rotulo: "Grupos que veem (quando for “Só os grupos”)", tipo: "relacaoMulti", relacao: rel("grupos", "id, nome", undefined, "ordem"), ajuda: "Os integrantes desses grupos veem o evento e recebem um aviso no site. Se não marcar nenhum, vale o grupo responsável." },
      status,
      publicarEm,
      demo,
    ],
  },

  // ---------- Assistir
  {
    slug: "devocionais",
    tabela: "devocionais",
    nome: "Devocional do dia",
    singular: "devocional",
    grupo: "Assistir",
    descricao: "Um devocional por dia: frase, passagem, reflexão e oração. Aparece em /devocional na data escolhida.",
    titulo: "titulo",
    subtitulo: "data",
    ordem: { coluna: "data", asc: false },
    verNoSite: (r) => `/devocional/${r.slug}`,
    campos: [
      { nome: "data", rotulo: "Dia", tipo: "data", obrigatorio: true, ajuda: "Só um devocional por dia. Ele aparece como “Devocional de hoje” nessa data." },
      { nome: "titulo", rotulo: "Tema", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "frase", rotulo: "Frase do dia", tipo: "textoLongo", obrigatorio: true, ajuda: "Curta, para abrir o devocional (até 400 letras)." },
      { nome: "frase_autor", rotulo: "Autor da frase (opcional)", tipo: "texto" },
      { nome: "passagem", rotulo: "Passagem bíblica", tipo: "texto", obrigatorio: true, ajuda: "Ex.: Salmos 23:1-6. Cada versículo vira uma tela. Ideal: até 10 versículos." },
      { nome: "texto", rotulo: "Devocional", tipo: "textoLongo", obrigatorio: true },
      { nome: "oracao", rotulo: "Oração", tipo: "textoLongo", obrigatorio: true },
      { nome: "capa_url", rotulo: "Foto de fundo da oração (opcional)", tipo: "imagem", tamanho: "1080 × 1920 px, em pé (tela de celular)" },
      { nome: "pregacao_id", rotulo: "Pregação ligada (opcional)", tipo: "relacao", relacao: rel("pregacoes", "id, titulo", undefined, "data"), ajuda: "Para os devocionais da semana seguirem a mensagem de domingo." },
      status,
      publicarEm,
      demo,
    ],
  },
  {
    slug: "pregacoes",
    tabela: "pregacoes",
    nome: "Mensagens (pregações)",
    descricao: "Os vídeos do canal da igreja no YouTube entram sozinhos, em até 30 minutos. Se um vídeo não tiver a ver, toque em Apagar: ele sai do site e não volta. No YouTube, nada muda.",
    singular: "pregação",
    grupo: "Assistir",
    titulo: "titulo",
    subtitulo: "data",
    ordem: { coluna: "data", asc: false },
    verNoSite: (r) => `/assistir/${r.slug}`,
    filhos: [
      { entidade: "referencias", fk: "pregacao_id", rotulo: "Referências bíblicas" },
      { entidade: "perguntas", fk: "pregacao_id", rotulo: "Perguntas (Depois do culto)" },
      { entidade: "quizzes", fk: "pregacao_id", rotulo: "Quiz da semana" },
    ],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "pregador", rotulo: "Pregador", tipo: "texto", obrigatorio: true },
      { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
      { nome: "serie_id", rotulo: "Série", tipo: "relacao", relacao: rel("series") },
      { nome: "grupo_id", rotulo: "Grupo (opcional)", tipo: "relacao", relacao: rel("grupos", "id, nome", undefined, "ordem"), ajuda: "Mostra a mensagem também na página do grupo." },
      { nome: "passagem_principal", rotulo: "Passagem principal", tipo: "texto" },
      { nome: "resumo", rotulo: "Resumo", tipo: "textoLongo" },
      { nome: "pontos", rotulo: "Pontos principais (um por linha)", tipo: "lista" },
      { nome: "estilo", rotulo: "Estilo do culto", tipo: "selecao", opcoes: [["", "—"], ...ESTILOS_CULTO], ajuda: "Usado no filtro da página de mensagens." },
      { nome: "temas", rotulo: "Temas", tipo: "tags", ajuda: "Separado por vírgula. Ex.: fé, família, oração. Também entram no filtro." },
      midiaProvedor,
      midiaId,
      midiaUrl,
      { nome: "orientacao", rotulo: "Formato do vídeo", tipo: "selecao", padrao: "horizontal", opcoes: [["horizontal", "Horizontal (16:9)"], ["vertical", "Vertical (9:16)"]] },
      { nome: "duracao_seg", rotulo: "Duração (segundos)", tipo: "numero" },
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1280 × 720 px, deitada (16:9, igual ao YouTube)" },
      { nome: "transcricao", rotulo: "Transcrição", tipo: "textoLongo" },
      status,
      publicarEm,
      demo,
    ],
  },
  {
    slug: "referencias",
    tabela: "pregacao_referencias",
    nome: "Referências da pregação",
    singular: "referência",
    grupo: "Assistir",
    oculta: true,
    titulo: "referencia",
    subtitulo: "frase",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "pregacao_id", rotulo: "Pregação", tipo: "relacao", obrigatorio: true, relacao: rel("pregacoes", "id, titulo", undefined, "data") },
      { nome: "referencia", rotulo: "Referência", tipo: "texto", obrigatorio: true, ajuda: "Ex.: João 3:16" },
      { nome: "minuto_seg", rotulo: "Momento no vídeo (segundos)", tipo: "numero" },
      { nome: "frase", rotulo: "Frase", tipo: "texto" },
      { nome: "revisada", rotulo: "Revisada", tipo: "booleano" },
      ordem,
    ],
  },
  {
    slug: "perguntas",
    tabela: "pregacao_perguntas",
    nome: "Perguntas da pregação",
    singular: "pergunta",
    grupo: "Assistir",
    oculta: true,
    titulo: "pergunta",
    subtitulo: "tipo",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "pregacao_id", rotulo: "Pregação", tipo: "relacao", obrigatorio: true, relacao: rel("pregacoes", "id, titulo", undefined, "data") },
      { nome: "pergunta", rotulo: "Pergunta", tipo: "texto", obrigatorio: true },
      { nome: "tipo", rotulo: "Para", tipo: "selecao", padrao: "reflexao", opcoes: [["reflexao", "Reflexão pessoal"], ["grupo", "Grupo"]] },
      ordem,
    ],
  },
  {
    slug: "galerias",
    tabela: "galerias",
    nome: "Fotos (álbuns)",
    singular: "álbum",
    grupo: "Agenda",
    descricao: "Escolha as melhores fotos de cada culto ou evento. O resto fica no link do álbum completo.",
    titulo: "titulo",
    subtitulo: "data",
    ordem: { coluna: "data", asc: false },
    verNoSite: (r) => `/fotos/${r.slug}`,
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true, ajuda: "Ex.: Culto de Natal 2026" },
      slug,
      { nome: "data", rotulo: "Data", tipo: "data" },
      { nome: "evento_id", rotulo: "Evento da agenda (opcional)", tipo: "relacao", relacao: rel("eventos", "id, titulo, inicio", (r) => `${String(r.titulo)} · ${String(r.inicio ?? "").slice(0, 10).split("-").reverse().join("/")}`, "inicio") },
      { nome: "grupo_id", rotulo: "Grupo ou ministério (opcional)", tipo: "relacao", relacao: rel("grupos", "id, nome", undefined, "ordem"), ajuda: "O álbum aparece também na página desse grupo." },
      { nome: "descricao", rotulo: "Texto curto", tipo: "textoLongo" },
      { nome: "video_url", rotulo: "Vídeo de apresentação (link do YouTube)", tipo: "texto", ajuda: "Opcional. Aparece em destaque no álbum e no feed de Fotos e vídeos." },
      { nome: "drive_pasta_url", rotulo: "Pasta do Google Drive (fotos e vídeos entram sozinhos)", tipo: "texto", ajuda: "Cole o link de uma pasta do Drive compartilhada como “Qualquer pessoa com o link”. As fotos e os vídeos dela aparecem no álbum, sem precisar enviar um por um." },
      { nome: "album_url", rotulo: "Link do álbum completo", tipo: "texto", ajuda: "Google Fotos, Instagram ou Drive com todas as fotos. Aparece como “Ver todas as fotos”." },
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1200 × 900 px, deitada (4:3)", ajuda: "Se deixar vazio, usa a primeira foto do álbum." },
      status,
      demo,
    ],
  },
  {
    slug: "series",
    tabela: "series",
    nome: "Séries",
    singular: "série",
    grupo: "Assistir",
    titulo: "titulo",
    subtitulo: "descricao",
    ordem: { coluna: "titulo", asc: true },
    filhos: [{ entidade: "pregacoes", fk: "serie_id", rotulo: "Pregações da série" }],
    campos: [{ nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true }, slug, { nome: "descricao", rotulo: "Descrição", tipo: "textoLongo" }, { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1280 × 720 px, deitada (16:9)" }, status, demo],
  },
  {
    slug: "playlists",
    tabela: "playlists",
    nome: "Playlists",
    singular: "playlist",
    grupo: "Assistir",
    descricao: "Louvor, vídeos e as músicas da Área Kids. Dentro de cada uma: cole links do YouTube, mude a ordem e tire vídeos.",
    titulo: "titulo",
    subtitulo: "area",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: (r) => (r.area === "kids" ? (r.icone === "tela" ? "/kids/desenhos" : "/kids/musicas") : r.slug ? `/assistir/playlists/${r.slug}` : "/assistir/louvores"),
    campos: [
      { nome: "titulo", rotulo: "Nome da playlist", tipo: "texto", obrigatorio: true },
      {
        nome: "area",
        rotulo: "Onde aparece",
        tipo: "selecao",
        obrigatorio: true,
        padrao: "louvor",
        opcoes: [
          ["louvor", "Louvor (Assistir → Playlists)"],
          ["videos", "Vídeos (Assistir → Playlists)"],
          ["kids", "Área Kids (Músicas e Desenhos)"],
        ],
      },
      { nome: "capa_url", rotulo: "Foto de capa (o rosto da playlist)", tipo: "imagem", tamanho: "1000 × 1000 px, quadrada", ajuda: "Quadrada fica melhor. Sem foto, usa a miniatura do primeiro vídeo." },
      slug,
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      {
        nome: "cor",
        rotulo: "Cor do botão (Kids)",
        tipo: "selecao",
        opcoes: [
          ["", "—"],
          ["vermelho", "Vermelho"],
          ["amarelo", "Amarelo"],
          ["azul", "Azul"],
          ["roxo", "Roxo"],
          ["escuro", "Escuro (noite)"],
        ],
        ajuda: "Só para a Área Kids.",
      },
      {
        nome: "icone",
        rotulo: "Desenho do botão (Kids)",
        tipo: "selecao",
        opcoes: [
          ["", "—"],
          ["musica", "Nota musical"],
          ["tela", "TV (vai para Desenhos)"],
          ["biblia", "Bíblia"],
          ["danca", "Dança"],
          ["letras", "Letras (aprender)"],
          ["lua", "Lua (dormir)"],
          ["estrela", "Estrela"],
          ["coracao", "Coração"],
          ["pomba", "Pomba"],
          ["arcoIris", "Arco-íris"],
          ["ovelha", "Ovelha"],
          ["peixe", "Peixe"],
          ["arca", "Arca"],
          ["harpa", "Harpa"],
          ["sorriso", "Sorriso"],
          ["festa", "Festa"],
          ["tulipa", "Tulipa"],
        ],
        ajuda: "Só para a Área Kids.",
      },
      { nome: "tema", rotulo: "Tema", tipo: "texto" },
      ordem,
      status,
      demo,
    ],
  },
  {
    slug: "musicas",
    tabela: "playlist_itens",
    nome: "Itens de playlist",
    singular: "item",
    grupo: "Assistir",
    oculta: true,
    titulo: "titulo",
    subtitulo: "artista",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "playlist_id", rotulo: "Playlist", tipo: "relacao", obrigatorio: true, relacao: rel("playlists") },
      { nome: "titulo", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "artista", rotulo: "Artista ou canal", tipo: "texto" },
      { nome: "provedor", rotulo: "Onde está", tipo: "selecao", obrigatorio: true, padrao: "youtube", opcoes: [["youtube", "YouTube"], ["spotify", "Spotify"], ["arquivo", "Arquivo"], ["outro", "Outro"]] },
      { nome: "midia_id", rotulo: "Código", tipo: "texto", ajuda: "YouTube: código do vídeo. Spotify: track/CÓDIGO." },
      { nome: "url", rotulo: "Link (se for arquivo)", tipo: "texto" },
      { nome: "duracao_seg", rotulo: "Duração (segundos)", tipo: "numero" },
      ordem,
    ],
  },

  // ---------- Estudar
  {
    slug: "karaoke",
    tabela: "karaoke_musicas",
    nome: "Karaokê",
    singular: "música",
    grupo: "Estudar",
    descricao: "Vídeos de playback com letra, separados por estilo.",
    titulo: "titulo",
    subtitulo: "estilo",
    ordem: { coluna: "estilo", asc: true },
    verNoSite: () => "/estudar/jogos/karaoke",
    campos: [
      { nome: "titulo", rotulo: "Nome da música", tipo: "texto", obrigatorio: true },
      { nome: "artista", rotulo: "Cantor ou ministério", tipo: "texto" },
      { nome: "estilo", rotulo: "Estilo", tipo: "selecao", obrigatorio: true, padrao: "adoracao", opcoes: ESTILOS_KARAOKE.map((e): [string, string] => [e.id, e.nome]) },
      { nome: "youtube_id", rotulo: "Link do vídeo no YouTube", tipo: "youtube", obrigatorio: true, ajuda: "Escolha um vídeo de playback com a letra na tela." },
      status,
      ordem,
    ],
  },
  {
    slug: "atividades",
    tabela: "atividades_area",
    nome: "Atividades dos professores",
    singular: "atividade",
    grupo: "Estudar",
    descricao: "Atividades internas de cada área. Não aparecem no site.",
    titulo: "titulo",
    subtitulo: "passagem",
    ordem: { coluna: "criado_em", asc: false },
    campos: [
      { nome: "titulo", rotulo: "Nome da atividade", tipo: "texto", obrigatorio: true },
      { nome: "area_id", rotulo: "Área", tipo: "relacao", obrigatorio: true, relacao: rel("areas_ensino", "id, nome", undefined, "ordem") },
      { nome: "tipo", rotulo: "O que é", tipo: "selecao", pilulas: true, padrao: "aula", opcoes: TIPOS_ATIVIDADE },
      { nome: "passagem", rotulo: "Texto da Bíblia ou tema", tipo: "texto" },
      { nome: "idade", rotulo: "Para quem (idade ou turma)", tipo: "texto" },
      { nome: "materiais", rotulo: "O que separar antes", tipo: "textoLongo", linhas: 3, ajuda: "Uma coisa por linha." },
      { nome: "roteiro", rotulo: "Como fazer, passo a passo", tipo: "textoLongo", linhas: 14 },
      { nome: "arquivo_url", rotulo: "Arquivo para imprimir", tipo: "arquivo", ajuda: "PDF, Word, PowerPoint ou foto de até 4 MB. Maior que isso, cole o link do Google Drive." },
    ],
  },
  {
    slug: "areas-ensino",
    tabela: "areas_ensino",
    nome: "Áreas dos professores",
    singular: "área",
    grupo: "Estudar",
    descricao: "As áreas que podem ter professor. Crie quantas precisar.",
    somenteAdmin: true,
    titulo: "nome",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "nome", rotulo: "Nome da área", tipo: "texto", obrigatorio: true },
      { nome: "grupo_id", rotulo: "Grupo do site", tipo: "relacao", relacao: rel("grupos", "id, nome", undefined, "ordem"), ajuda: "Se escolher, o professor também mexe nos cursos desse grupo." },
      { nome: "curso_id", rotulo: "Ou um curso só", tipo: "relacao", relacao: rel("cursos"), ajuda: "Se escolher, o professor mexe nas aulas desse curso." },
      ordem,
    ],
  },
  {
    slug: "trilhas",
    tabela: "trilhas",
    nome: "Trilhas: seções",
    singular: "trilha",
    grupo: "Estudar",
    descricao: "Cada seção de cursos das Trilhas (as escolas dos ministérios ficam em Grupos).",
    titulo: "titulo",
    subtitulo: "categoria",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: () => "/estudar/trilhas",
    filhos: [{ entidade: "cursos", fk: "trilha_id", rotulo: "Cursos desta trilha" }],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "categoria", rotulo: "Categoria", tipo: "selecao", obrigatorio: true, opcoes: [["novos_membros", "Novos membros"], ["grupos", "Grupos"], ["temas_biblicos", "Temas bíblicos"], ["comunidade", "Comunidade"]] },
      { nome: "descricao", rotulo: "Descrição", tipo: "textoLongo" },
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1600 × 900 px, deitada (16:9)" },
      ordem,
      status,
      demo,
    ],
  },
  {
    slug: "cursos",
    tabela: "cursos",
    nome: "Trilhas: cursos",
    singular: "curso",
    grupo: "Estudar",
    titulo: "titulo",
    subtitulo: "subtitulo",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: (r) => `/estudar/trilhas/curso/${r.slug}`,
    filhos: [
      { entidade: "modulos", fk: "curso_id", rotulo: "Módulos" },
      { entidade: "aulas", fk: "curso_id", rotulo: "Aulas" },
      { entidade: "quizzes", fk: "curso_id", rotulo: "Prova final" },
      { entidade: "turmas", fk: "curso_id", rotulo: "Turmas" },
    ],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "trilha_id", rotulo: "Trilha", tipo: "relacao", obrigatorio: true, relacao: rel("trilhas", "id, titulo", undefined, "ordem") },
      { nome: "para_quem", rotulo: "Para quem é", tipo: "selecao", padrao: "participantes", opcoes: [["participantes", "Quem participa do grupo ou ministério"], ["lideres", "Quem quer liderar ou ensinar"]], ajuda: "Cursos de liderança e de professores ficam só nas Trilhas: não aparecem nas páginas dos grupos." },
      { nome: "subtitulo", rotulo: "Subtítulo", tipo: "texto" },
      { nome: "descricao", rotulo: "Descrição", tipo: "textoLongo" },
      { nome: "formato", rotulo: "Formato", tipo: "selecao", padrao: "sob_demanda", opcoes: [["sob_demanda", "No seu ritmo (online)"], ["presencial", "Presencial (com turmas)"], ["hibrido", "Híbrido"]] },
      {
        nome: "categoria_comunidade",
        rotulo: "Área (cursos para a comunidade)",
        tipo: "selecao",
        opcoes: [["", "—"], ["ingles", "Inglês"], ["informatica", "Informática"], ["inclusao_digital", "Inclusão digital"], ["photoshop", "Photoshop"], ["criatividade", "Criatividade"], ["trabalho", "Trabalho"], ["cidadania", "Cidadania"], ["vida_pratica", "Vida prática"], ["saude", "Saúde"], ["frances", "Francês"], ["idiomas", "Idiomas"], ["financas", "Finanças"]],
      },
      { nome: "carga_horaria_min", rotulo: "Carga horária (minutos)", tipo: "numero" },
      { nome: "instrutor_nome", rotulo: "Instrutor", tipo: "texto" },
      { nome: "pre_requisitos", rotulo: "Pré-requisitos", tipo: "texto" },
      { nome: "criterio_conclusao", rotulo: "Conclusão", tipo: "selecao", padrao: "todas_aulas", opcoes: [["todas_aulas", "Assistir todas as aulas"], ["aulas_e_quiz", "Aulas + quiz"], ["presenca", "Presença"]] },
      { nome: "emite_comprovante", rotulo: "Emite comprovante", tipo: "booleano" },
      { nome: "destaque_home", rotulo: "Destacar na página inicial", tipo: "booleano" },
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1280 × 720 px, deitada (16:9), com o título grande e legível" },
      ordem,
      status,
      publicarEm,
      demo,
    ],
  },
  {
    slug: "modulos",
    tabela: "modulos",
    nome: "Módulos",
    singular: "módulo",
    grupo: "Estudar",
    oculta: true,
    titulo: "titulo",
    ordem: { coluna: "ordem", asc: true },
    filhos: [{ entidade: "aulas", fk: "modulo_id", rotulo: "Aulas deste módulo" }],
    campos: [{ nome: "curso_id", rotulo: "Curso", tipo: "relacao", obrigatorio: true, relacao: rel("cursos") }, { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true }, ordem],
  },
  {
    slug: "aulas",
    tabela: "aulas",
    nome: "Aulas",
    singular: "aula",
    grupo: "Estudar",
    oculta: true,
    leituraEspecial: "aula",
    titulo: "titulo",
    subtitulo: "slug",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "curso_id", rotulo: "Curso", tipo: "relacao", obrigatorio: true, relacao: rel("cursos") },
      { nome: "modulo_id", rotulo: "Módulo", tipo: "relacao", obrigatorio: true, relacao: rel("modulos", "id, titulo, cursos(titulo)", (r) => `${(r.cursos as { titulo?: string } | null)?.titulo ?? ""} › ${r.titulo}`, "ordem") },
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "aberta", rotulo: "Aula grátis (aberta sem matrícula)", tipo: "booleano" },
      { nome: "texto", rotulo: "Conteúdo", tipo: "textoLongo" },
      midiaProvedor,
      midiaId,
      midiaUrl,
      { nome: "duracao_seg", rotulo: "Duração (segundos)", tipo: "numero" },
      { nome: "referencias", rotulo: "Leituras bíblicas (uma por linha)", tipo: "lista" },
      { nome: "atividade", rotulo: "Atividade", tipo: "textoLongo" },
      ordem,
    ],
  },
  {
    slug: "turmas",
    tabela: "turmas",
    nome: "Turmas",
    singular: "turma",
    grupo: "Estudar",
    oculta: true,
    titulo: "nome",
    subtitulo: "inicio",
    ordem: { coluna: "inicio", asc: true },
    campos: [
      { nome: "curso_id", rotulo: "Curso", tipo: "relacao", obrigatorio: true, relacao: rel("cursos") },
      { nome: "nome", rotulo: "Nome da turma", tipo: "texto", obrigatorio: true },
      { nome: "formato", rotulo: "Formato", tipo: "selecao", padrao: "presencial", opcoes: [["presencial", "Presencial"], ["hibrido", "Híbrido"], ["online", "Online"]] },
      { nome: "local", rotulo: "Local", tipo: "texto" },
      { nome: "inicio", rotulo: "Início", tipo: "dataHora" },
      { nome: "fim", rotulo: "Fim", tipo: "dataHora" },
      { nome: "vagas", rotulo: "Vagas", tipo: "numero", obrigatorio: true },
      { nome: "inscricao_aberta", rotulo: "Inscrições abertas", tipo: "booleano", padrao: true },
      status,
      demo,
    ],
  },
  {
    slug: "quizzes",
    tabela: "quizzes",
    nome: "Provas e quizzes",
    singular: "quiz",
    descricao: "Abra uma prova e toque em Perguntas para mudar, criar ou apagar.",
    grupo: "Estudar",
    titulo: "titulo",
    subtitulo: "semana",
    ordem: { coluna: "titulo", asc: true },
    verNoSite: (r) => (r.curso_id ? null : `/estudar/quiz/${r.id}`),
    filhos: [{ entidade: "perguntas-quiz", fk: "quiz_id", rotulo: "Perguntas" }],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      { nome: "curso_id", rotulo: "Prova final do curso", tipo: "relacao", relacao: rel("cursos"), ajuda: "Escolha o curso se esta for a prova do certificado. Cada curso tem uma prova só." },
      { nome: "pregacao_id", rotulo: "Pregação", tipo: "relacao", relacao: rel("pregacoes", "id, titulo", undefined, "data") },
      { nome: "semana", rotulo: "Semana de", tipo: "data" },
      status,
      demo,
    ],
  },
  {
    slug: "perguntas-quiz",
    tabela: "quiz_perguntas",
    nome: "Perguntas do quiz",
    singular: "pergunta",
    grupo: "Estudar",
    oculta: true,
    leituraEspecial: "quizPergunta",
    titulo: "enunciado",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "quiz_id", rotulo: "Quiz", tipo: "relacao", obrigatorio: true, relacao: rel("quizzes") },
      { nome: "enunciado", rotulo: "Pergunta", tipo: "texto", obrigatorio: true },
      { nome: "opcoes", rotulo: "Alternativas (uma por linha)", tipo: "listaJson", obrigatorio: true },
      { nome: "correta", rotulo: "Número da alternativa certa", tipo: "opcaoCerta", obrigatorio: true, ajuda: "1 = primeira linha, 2 = segunda..." },
      { nome: "explicacao", rotulo: "Explicação (aparece depois de responder)", tipo: "texto" },
      { nome: "referencia", rotulo: "De onde veio (vídeo ou versículo)", tipo: "texto" },
      ordem,
    ],
  },
  {
    slug: "planos",
    tabela: "planos_leitura",
    nome: "Planos de leitura",
    singular: "plano",
    grupo: "Estudar",
    titulo: "titulo",
    subtitulo: "descricao",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: (r) => `/estudar/planos/${r.slug}`,
    filhos: [{ entidade: "dias-plano", fk: "plano_id", rotulo: "Leituras de cada dia" }],
    campos: [
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      slug,
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      { nome: "dias", rotulo: "Quantidade de dias", tipo: "numero", obrigatorio: true },
      { nome: "livro", rotulo: "Livro", tipo: "texto" },
      { nome: "tema", rotulo: "Tema", tipo: "texto" },
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1200 × 800 px, deitada (3:2)" },
      ordem,
      status,
      demo,
    ],
  },
  {
    slug: "dias-plano",
    tabela: "plano_dias",
    nome: "Dias do plano",
    singular: "dia",
    grupo: "Estudar",
    oculta: true,
    chave: ["plano_id", "dia"],
    titulo: "dia",
    subtitulo: "leituras",
    ordem: { coluna: "dia", asc: true },
    campos: [
      { nome: "plano_id", rotulo: "Plano", tipo: "relacao", obrigatorio: true, soAoCriar: true, relacao: rel("planos_leitura") },
      { nome: "dia", rotulo: "Dia", tipo: "numero", obrigatorio: true, soAoCriar: true },
      { nome: "leituras", rotulo: "Leituras (uma por linha)", tipo: "lista", obrigatorio: true, ajuda: "Ex.: Marcos 1" },
      { nome: "reflexao", rotulo: "Reflexão", tipo: "textoLongo" },
    ],
  },
  {
    slug: "biblia",
    tabela: "biblia_versoes",
    nome: "Versões da Bíblia",
    singular: "versão",
    grupo: "Estudar",
    descricao: "Ative só versões com licença verificada.",
    somenteAdmin: true,
    chave: ["sigla"],
    titulo: "sigla",
    subtitulo: "nome",
    ordem: { coluna: "ordem", asc: true },
    campos: [
      { nome: "sigla", rotulo: "Sigla", tipo: "texto", obrigatorio: true, soAoCriar: true },
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "licenca_status", rotulo: "Licença", tipo: "selecao", padrao: "pendente", opcoes: [["pendente", "Aguardando"], ["verificada", "Verificada"], ["recusada", "Recusada"]] },
      { nome: "ativa", rotulo: "Ativa no site", tipo: "booleano" },
      { nome: "fornecedor", rotulo: "Fornecedor", tipo: "texto" },
      { nome: "fornecedor_id", rotulo: "Código no fornecedor", tipo: "texto" },
      { nome: "atribuicao", rotulo: "Texto de direitos autorais", tipo: "texto" },
      { nome: "restricoes", rotulo: "Restrições da licença", tipo: "texto" },
      ordem,
    ],
  },

  // ---------- Kids
  {
    slug: "kids",
    tabela: "kids_conteudos",
    nome: "Área Kids",
    singular: "conteúdo kids",
    grupo: "Kids",
    titulo: "titulo",
    subtitulo: "tipo",
    ordem: { coluna: "ordem", asc: true },
    verNoSite: () => "/kids",
    campos: [
      { nome: "tipo", rotulo: "Tipo", tipo: "selecao", obrigatorio: true, opcoes: [["historia", "História"], ["video", "Vídeo"], ["musica", "Música"], ["jogo", "Jogo"]] },
      { nome: "titulo", rotulo: "Título", tipo: "texto", obrigatorio: true },
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      midiaProvedor,
      midiaId,
      midiaUrl,
      { nome: "capa_url", rotulo: "Capa", tipo: "imagem", tamanho: "1280 × 720 px, deitada (16:9)" },
      ordem,
      status,
      demo,
    ],
  },
];

export const entidadePorSlug = (s: string) => entidades.find((e) => e.slug === s);
export const chaveDe = (e: Entidade) => e.chave ?? ["id"];
export const idDoRegistro = (e: Entidade, r: Record<string, unknown>) => chaveDe(e).map((k) => String(r[k])).join("~");

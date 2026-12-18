import type { NomeIcone, Tom } from "@/components/icone";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AREAS_COMUNIDADE, areaDoCurso } from "@/lib/cursos-comunidade";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

/**
 * Trilhas de formação da igreja, na ordem do caminho de quem chega:
 * 1 Primeiros Passos → 2 Escola da Palavra → 3 Grupos (quem participa) → 4 Servir com Propósito (ministérios, professores e líderes) → 5 Espaço Cidadania → 6 Empreendedorismo.
 * Cada área tem subgrupos (ex.: cada ministério) e cada subgrupo tem os seus cursos.
 */
export type IdArea = "primeiros-passos" | "escola-da-palavra" | "grupos" | "ministerios" | "cidadania" | "empreendedorismo";

export const AREAS_TRILHA: { id: IdArea; passo: number; nome: string; tipo: string; texto: string; icone: NomeIcone; tom: Tom; cor: string; trilhas?: string[] }[] = [
  {
    id: "primeiros-passos",
    passo: 1,
    nome: "Primeiros Passos",
    tipo: "Novos membros",
    texto: "Para quem está chegando: conheça a igreja, a fé e dê os primeiros passos com Jesus.",
    icone: "ola",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
    trilhas: ["novos-membros", "escola-bem-vindos", "escola-batismo", "escola-igreja"],
  },
  {
    id: "escola-da-palavra",
    passo: 2,
    nome: "Escola da Palavra",
    tipo: "Teologia",
    texto: "Estude a Bíblia com profundidade: doutrina, história e grandes temas da fé.",
    icone: "biblia",
    tom: "vermelho",
    cor: "from-vermelho to-zinc-950",
    trilhas: ["temas-biblicos", "escola-ensino-biblico"],
  },
  {
    id: "grupos",
    passo: 3,
    nome: "Grupos Missionários",
    tipo: "Para quem participa",
    texto: "Cursos para quem participa dos grupos: crianças, juniores, adolescentes, jovens, mulheres, homens e casais.",
    icone: "pessoas",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
  },
  {
    id: "ministerios",
    passo: 4,
    nome: "Servir com Propósito",
    tipo: "Ministérios e liderança",
    texto: "Para quem quer servir, ensinar ou liderar: cada ministério tem a sua trilha de capacitação.",
    icone: "maos",
    tom: "azul",
    cor: "from-azul to-zinc-950",
  },
  {
    id: "cidadania",
    passo: 5,
    nome: "Espaço Cidadania",
    tipo: "Para toda a comunidade",
    texto: "Cursos grátis para a vida: saúde, línguas, trabalho, dinheiro e tecnologia.",
    icone: "globo",
    tom: "roxo",
    cor: "from-roxo to-zinc-950",
    trilhas: ["comunidade"],
  },
  {
    id: "empreendedorismo",
    passo: 6,
    nome: "Empreendedorismo",
    tipo: "Trabalho e negócios",
    texto: "Para quem quer começar ou organizar um pequeno negócio: ideia, preço, vendas, MEI e propósito.",
    icone: "brilho",
    tom: "vermelho",
    cor: "from-vermelho to-zinc-950",
    trilhas: ["emp-comecar", "emp-dinheiro", "emp-vendas", "emp-formalizar", "emp-proposito"],
  },
];

export const areaTrilha = (id: string) => AREAS_TRILHA.find((a) => a.id === id);

export type CursoTrilha = {
  slug: string;
  titulo: string;
  subtitulo: string | null;
  capa_url: string | null;
  categoria_comunidade: string | null;
  fonte_nome: string | null;
  instrutor_nome: string | null;
  carga_horaria_min: number | null;
  ordem: number;
  destaque_home: boolean;
  aulas: number;
  para_quem: string;
};

export type Subgrupo = {
  id: string;
  titulo: string;
  texto: string | null;
  icone: NomeIcone;
  /** classes de cor (fundo claro + texto) */
  claro: string;
  textoCor: string;
  cursos: CursoTrilha[];
};

export type AreaMontada = (typeof AREAS_TRILHA)[number] & { subgrupos: Subgrupo[]; total: number };

/** Trilha geral de liderança (e o subgrupo que junta tudo para professores e líderes). */
const LIDERANCA = "grupos-e-ministerios";

/** Ícone de cada tema do Empreendedorismo. */
const ICONE_TEMA: Record<string, NomeIcone> = { "emp-comecar": "bussola", "emp-dinheiro": "estrela", "emp-vendas": "whatsapp", "emp-formalizar": "documento", "emp-proposito": "maos" };

const PADRAO = { claro: "bg-suave", textoCor: "text-texto" };
const TOM_CLASSES: Record<Tom, { claro: string; textoCor: string }> = {
  vermelho: { claro: "bg-vermelho-claro", textoCor: "text-vermelho" },
  amarelo: { claro: "bg-amarelo-claro", textoCor: "text-amarelo-escuro" },
  azul: { claro: "bg-azul-claro", textoCor: "text-azul" },
  roxo: { claro: "bg-roxo-claro", textoCor: "text-roxo" },
  escuro: { claro: "bg-texto", textoCor: "text-amarelo" },
  neutro: PADRAO,
  ouro: { claro: "bg-amarelo-claro", textoCor: "text-amarelo-escuro" },
};
export const classesDoTom = (t: Tom) => TOM_CLASSES[t] ?? PADRAO;

/** Lê as trilhas publicadas e monta as áreas com subgrupos e cursos. */
export async function montarTrilhas(): Promise<AreaMontada[]> {
  const supabase = await criarClienteServidor();
  const { data } = await supabase
    .from("trilhas")
    .select("id, slug, titulo, descricao, categoria, grupo_id, ordem, grupos(slug, nome, tipo, cor, icone), cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, instrutor_nome, carga_horaria_min, ordem, destaque_home, para_quem, modulos(aulas(id)))")
    .order("ordem");
  const trilhas = (data ?? []).map((t) => ({
    ...t,
    cursos: (t.cursos ?? [])
      .map(
        (c): CursoTrilha => ({
          slug: c.slug,
          titulo: c.titulo,
          subtitulo: c.subtitulo,
          capa_url: c.capa_url,
          categoria_comunidade: c.categoria_comunidade,
          fonte_nome: c.fonte_nome,
          instrutor_nome: c.instrutor_nome,
          carga_horaria_min: c.carga_horaria_min,
          ordem: c.ordem,
          destaque_home: !!c.destaque_home,
          para_quem: c.para_quem,
          aulas: (c.modulos ?? []).reduce((n, m) => n + (m.aulas?.length ?? 0), 0),
        }),
      )
      .sort((a, b) => a.ordem - b.ordem),
  }));

  const usadas = new Set(AREAS_TRILHA.flatMap((a) => a.trilhas ?? []));
  const subDaTrilha = (t: (typeof trilhas)[number], area: (typeof AREAS_TRILHA)[number]): Subgrupo => {
    const g = t.grupos;
    const cor = g ? corDoGrupo(g) : null;
    return {
      id: t.slug.replace(/^(escola|emp)-/, ""),
      titulo: g?.nome ?? t.titulo,
      texto: t.descricao,
      icone: g ? iconeDoGrupo(g) : (ICONE_TEMA[t.slug] ?? area.icone),
      claro: cor?.claro ?? classesDoTom(area.tom).claro,
      textoCor: cor?.texto ?? classesDoTom(area.tom).textoCor,
      // O que é de professor ou líder fica só em "Professores e líderes"
      cursos: t.cursos.filter((c) => c.para_quem !== "lideres"),
    };
  };

  return AREAS_TRILHA.map((area) => {
    let subgrupos: Subgrupo[];
    if (area.id === "cidadania") {
      const cursos = trilhas.filter((t) => area.trilhas?.includes(t.slug)).flatMap((t) => t.cursos);
      subgrupos = AREAS_COMUNIDADE.map((a) => ({
        id: a.id,
        titulo: a.titulo,
        texto: a.texto,
        icone: a.icone,
        ...classesDoTom(area.tom),
        cursos: cursos.filter((c) => areaDoCurso(c.categoria_comunidade).id === a.id),
      }));
    } else if (area.id === "ministerios") {
      // Só capacitação: os ministérios e, juntos num lugar só, os cursos de professores e líderes
      const escolas = trilhas.filter((t) => t.categoria === "grupos" && !usadas.has(t.slug) && t.slug !== LIDERANCA);
      const lideranca: Subgrupo = {
        id: LIDERANCA,
        titulo: "Professores e líderes",
        texto: "Para quem quer ensinar, cuidar de pessoas ou liderar um grupo da igreja.",
        icone: "capelo",
        ...classesDoTom("vermelho"),
        cursos: trilhas.filter((t) => t.categoria === "grupos").flatMap((t) => t.cursos.filter((c) => c.para_quem === "lideres")),
      };
      subgrupos = [lideranca, ...escolas.filter((t) => t.grupos?.tipo === "ministerio").map((t) => subDaTrilha(t, area))];
    } else if (area.id === "grupos") {
      subgrupos = trilhas.filter((t) => t.grupos?.tipo === "grupo_missionario").map((t) => subDaTrilha(t, area));
    } else {
      subgrupos = (area.trilhas ?? []).map((s) => trilhas.find((t) => t.slug === s)).filter((t) => t !== undefined).map((t) => subDaTrilha(t, area));
    }
    // Os que já têm cursos aparecem primeiro
    subgrupos.sort((a, b) => Number(b.cursos.length > 0) - Number(a.cursos.length > 0));
    return { ...area, subgrupos, total: subgrupos.reduce((n, s) => n + s.cursos.length, 0) };
  });
}

/** Onde o curso fica (para o caminho "Trilhas › Área › Subgrupo"). */
export function ondeFica(areas: AreaMontada[], slugCurso: string) {
  for (const a of areas) for (const s of a.subgrupos) if (s.cursos.some((c) => c.slug === slugCurso)) return { area: a, sub: s };
  return null;
}

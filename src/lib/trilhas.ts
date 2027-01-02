import type { NomeIcone, Tom } from "@/components/icone";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { Database } from "@/lib/supabase/database.types";
import { AREAS_COMUNIDADE, areaDoCurso } from "@/lib/cursos-comunidade";
import { AREAS_TRILHA } from "@/lib/areas-trilha";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export { AREAS_TRILHA };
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
  /** Lugar na fila dos mais vistos (1 = o mais visto). Sem visita ainda: Infinity. */
  posicao: number;
  muito_visto: boolean;
  quizzes: { id: string }[];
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

/** Os temas da área Vida com Jesus, cada um juntando os cursos de uma ou mais trilhas do painel. */
const TEMAS_FE: { id: string; titulo: string; texto: string; icone: NomeIcone; trilhas: string[] }[] = [
  { id: "comecar", titulo: "Começar com Jesus", texto: "Os primeiros passos na fé, o batismo e a vida na igreja.", icone: "ola", trilhas: ["novos-membros", "escola-bem-vindos", "escola-batismo", "escola-igreja"] },
  { id: "biblia", titulo: "Entender a Bíblia", texto: "Como ler, o que diz cada livro e a história da Igreja.", icone: "biblia", trilhas: ["temas-biblicos", "escola-ensino-biblico"] },
  { id: "familia", titulo: "Casamento e família", texto: "Edificar o casamento, criar os filhos e viver em paz dentro de casa.", icone: "casa", trilhas: ["escola-casais"] },
];

/** Ícone de cada tema do Empreendedorismo. */
const ICONE_TEMA: Record<string, NomeIcone> = { "emp-comecar": "bussola", "emp-dinheiro": "estrela", "emp-vendas": "whatsapp", "emp-formalizar": "documento", "emp-proposito": "maos" };

const PADRAO = { claro: "bg-suave", textoCor: "text-texto" };
const TOM_CLASSES: Record<Tom, { claro: string; textoCor: string }> = {
  vermelho: { claro: "bg-vermelho-claro", textoCor: "text-vermelho" },
  amarelo: { claro: "bg-amarelo-claro", textoCor: "text-amarelo-escuro" },
  azul: { claro: "bg-azul-claro", textoCor: "text-azul" },
  roxo: { claro: "bg-roxo-claro", textoCor: "text-roxo" },
  verde: { claro: "bg-verde-claro", textoCor: "text-verde-escuro" },
  escuro: { claro: "bg-texto", textoCor: "text-amarelo" },
  neutro: PADRAO,
  ouro: { claro: "bg-amarelo-claro", textoCor: "text-amarelo-escuro" },
};
export const classesDoTom = (t: Tom) => TOM_CLASSES[t] ?? PADRAO;

/** Os mais vistos primeiro; empatou ou ninguém viu ainda, vale a ordem do painel. */
export const porProcura = (a: CursoTrilha, b: CursoTrilha) => (a.posicao === b.posicao ? a.ordem - b.ordem : a.posicao - b.posicao);

/** A lista toda pesa mais de 100 KB: sem guardar, cada visita à inicial gastaria a cota de tráfego do banco. Lê sem conta: só o que é público. */
const lerTrilhas = unstable_cache(async () => {
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const [{ data, error }, { data: vistos }] = await Promise.all([
    supabase
    .from("trilhas")
    .select("id, slug, titulo, descricao, categoria, grupo_id, ordem, grupos(slug, nome, tipo, cor, icone), cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, instrutor_nome, carga_horaria_min, ordem, destaque_home, para_quem, quizzes(id), modulos(aulas(id)))")
    .order("ordem"),
    supabase.rpc("cursos_mais_vistos"),
  ]);
  if (error) throw error; // erro não fica guardado
  return { data, vistos };
}, ["trilhas"], { revalidate: 300 });

/** Monta as áreas com subgrupos e cursos a partir das trilhas publicadas. */
export async function montarTrilhas(): Promise<AreaMontada[]> {
  const { data, vistos } = await lerTrilhas().catch(() => ({ data: null, vistos: null }));
  const lugar = new Map((vistos ?? []).map((v) => [v.slug, v]));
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
          quizzes: c.quizzes,
          posicao: lugar.get(c.slug)?.posicao ?? Infinity,
          muito_visto: !!lugar.get(c.slug)?.muito_visto,
          aulas: (c.modulos ?? []).reduce((n, m) => n + (m.aulas?.length ?? 0), 0),
        }),
      )
      .sort(porProcura),
  }));

  const usadas = new Set(AREAS_TRILHA.flatMap((a) => a.trilhas ?? []));
  const subDaTrilha = (t: (typeof trilhas)[number], area: (typeof AREAS_TRILHA)[number]): Subgrupo => {
    // Nas trilhas de negócios e da comunidade o grupo só diz quem cuida; o nome é o da trilha
    const g = t.categoria === "grupos" ? t.grupos : null;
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

  // É grupo missionário, mas os cursos de negócios são capacitação
  const CHOMNEQ = "escola-chomneq";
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
      subgrupos = [lideranca, ...escolas.filter((t) => t.grupos?.tipo === "ministerio" || t.slug === CHOMNEQ).map((t) => subDaTrilha(t, area))];
    } else if (area.id === "vida-com-jesus") {
      const temas = TEMAS_FE.map(({ trilhas: slugs, ...tema }) => ({ ...tema, ...classesDoTom(area.tom), cursos: trilhas.filter((t) => slugs.includes(t.slug)).flatMap((t) => t.cursos.filter((c) => c.para_quem !== "lideres")) }));
      // Depois dos temas, os cursos próprios de cada grupo missionário (os de casais já estão em "familia")
      subgrupos = [...temas, ...trilhas.filter((t) => t.grupos?.tipo === "grupo_missionario" && t.slug !== CHOMNEQ && !usadas.has(t.slug)).map((t) => subDaTrilha(t, area))];
    } else {
      subgrupos = (area.trilhas ?? []).map((s) => trilhas.find((t) => t.slug === s)).filter((t) => t !== undefined).map((t) => subDaTrilha(t, area));
    }
    for (const x of subgrupos) x.cursos.sort(porProcura);
    // Os que já têm cursos aparecem primeiro e, entre eles, o que tem o curso mais procurado
    const melhor = (x: Subgrupo) => x.cursos[0]?.posicao ?? Infinity;
    subgrupos.sort((a, b) => Number(b.cursos.length > 0) - Number(a.cursos.length > 0) || (melhor(a) === melhor(b) ? 0 : melhor(a) - melhor(b)));
    return { ...area, subgrupos, total: subgrupos.reduce((n, s) => n + s.cursos.length, 0) };
  });
}

/** Onde o curso fica (para o caminho "Trilhas › Área › Subgrupo"). */
export function ondeFica(areas: AreaMontada[], slugCurso: string) {
  for (const a of areas) for (const s of a.subgrupos) if (s.cursos.some((c) => c.slug === slugCurso)) return { area: a, sub: s };
  return null;
}

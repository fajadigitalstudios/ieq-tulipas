import { criarClienteServidor } from "@/lib/supabase/server";
import { lerTrecho } from "@/lib/devocional";
import { arteDaData } from "@/lib/artes";
import { diaDoCalendario, oracaoDoDia, textoDoDia, somarData, INICIO, FIM } from "@/conteudo/devocionais";

/**
 * Devocional de cada dia.
 * Vem do calendário automático (planos por tema, até 31/12/2028), trocando à meia-noite de Brasília.
 * Se a equipe publicar um devocional no painel para a mesma data, o do painel tem prioridade.
 */
export type DevocionalDia = {
  /** Data do devocional ("AAAA-MM-DD"): é por ela que o progresso é guardado. */
  data: string;
  slug: string;
  titulo: string;
  frase: string;
  frase_autor: string | null;
  /** Pensamento motivador do dia (para o cartão de compartilhar). */
  pensamento: string | null;
  passagem: string;
  texto: string;
  oracao: string;
  capa_url: string | null;
  arte: number;
  pregacao_id: string | null;
  demo: boolean;
  plano: { slug: string; titulo: string; dia: number; total: number; arte: number } | null;
};

export type ResumoDia = Pick<DevocionalDia, "data" | "slug" | "titulo" | "passagem">;

const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Versículo-chave sem a numeração ("Porque Deus amou..."). */
async function textoDoVersiculo(ref: string) {
  const t = await lerTrecho(ref);
  if (!t) return ref;
  return t.versiculos.map(([, v]) => v).join(" ");
}

/** Devocional gerado pelo calendário (sem consultar o banco). */
export async function devocionalGerado(data: string): Promise<DevocionalDia | null> {
  const achado = diaDoCalendario(data);
  if (!achado) return null;
  const { plano, dia } = achado;
  return {
    data,
    slug: data,
    titulo: dia.titulo,
    frase: await textoDoVersiculo(dia.chave),
    frase_autor: dia.chave,
    pensamento: dia.pensamento,
    passagem: dia.passagem,
    texto: textoDoDia(dia),
    oracao: oracaoDoDia(plano, dia, data),
    capa_url: null,
    arte: arteDaData(data),
    pregacao_id: null,
    demo: false,
    plano: { slug: plano.slug, titulo: plano.titulo, dia: dia.n, total: plano.dias.length, arte: plano.arte },
  };
}

const CAMPOS = "id, slug, titulo, data, frase, frase_autor, passagem, texto, oracao, capa_url, pregacao_id, status, demo";

/** Devocional de uma data: o do painel (se houver) ou o do calendário. */
export async function devocionalDaData(data: string): Promise<DevocionalDia | null> {
  if (!DATA.test(data)) return null;
  const supabase = await criarClienteServidor();
  const { data: d } = await supabase.from("devocionais").select(CAMPOS).eq("status", "publicado").eq("data", data).maybeSingle();
  const gerado = await devocionalGerado(data);
  if (!d) return gerado;
  return {
    data,
    slug: d.slug,
    titulo: d.titulo,
    frase: d.frase,
    frase_autor: d.frase_autor,
    pensamento: gerado?.pensamento ?? null,
    passagem: d.passagem,
    texto: d.texto,
    oracao: d.oracao,
    capa_url: d.capa_url,
    arte: arteDaData(data),
    pregacao_id: d.pregacao_id,
    demo: d.demo,
    plano: null,
  };
}

/** Devocional pelo endereço: uma data ("2027-03-28") ou o slug de um devocional do painel. */
export async function devocionalPorSlug(slug: string, podeVerFuturo: () => Promise<boolean>, hoje: string): Promise<DevocionalDia | null> {
  if (DATA.test(slug)) {
    if (slug > hoje && !(await podeVerFuturo())) return null;
    return devocionalDaData(slug);
  }
  const supabase = await criarClienteServidor();
  const { data: d } = await supabase.from("devocionais").select(CAMPOS).eq("slug", slug).maybeSingle();
  if (!d) return null;
  if (d.data > hoje && !(await podeVerFuturo())) return null;
  return {
    data: d.data,
    slug: d.slug,
    titulo: d.titulo,
    frase: d.frase,
    frase_autor: d.frase_autor,
    pensamento: diaDoCalendario(d.data)?.dia.pensamento ?? null,
    passagem: d.passagem,
    texto: d.texto,
    oracao: d.oracao,
    capa_url: d.capa_url,
    arte: arteDaData(d.data),
    pregacao_id: d.pregacao_id,
    demo: d.demo,
    plano: null,
  };
}

/** Dias anteriores a `hoje` (mais recentes primeiro), misturando painel e calendário. */
export async function diasAnteriores(hoje: string, quantos = 14): Promise<ResumoDia[]> {
  const desde = somarData(hoje, -quantos);
  const supabase = await criarClienteServidor();
  const { data } = await supabase
    .from("devocionais")
    .select("slug, titulo, data, passagem")
    .eq("status", "publicado")
    .lt("data", hoje)
    .gte("data", desde)
    .order("data", { ascending: false });
  const doPainel = new Map((data ?? []).map((d) => [d.data, d]));
  const lista: ResumoDia[] = [];
  for (let i = 1; i <= quantos; i++) {
    const dia = somarData(hoje, -i);
    const p = doPainel.get(dia);
    if (p) {
      lista.push({ data: dia, slug: p.slug, titulo: p.titulo, passagem: p.passagem });
      continue;
    }
    if (dia < INICIO || dia > FIM) continue;
    const g = diaDoCalendario(dia);
    if (g) lista.push({ data: dia, slug: dia, titulo: g.dia.titulo, passagem: g.dia.passagem });
  }
  return lista;
}

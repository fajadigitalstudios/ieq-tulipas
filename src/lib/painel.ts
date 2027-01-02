import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual, type Usuario } from "@/lib/auth";
import { chaveDe, type Campo, type Entidade } from "@/config/painel";

export type Registro = Record<string, unknown>;

/** Cliente sem tipos para tabelas escolhidas em tempo de execução (o RLS continua valendo). */
export async function bancoLivre() {
  return (await criarClienteServidor()) as unknown as SupabaseClient;
}

/** Telas gerais do painel (dados da igreja etc.): só quem edita o site inteiro. */
export async function exigirEditor() {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel");
  if (!u.eEditor) redirect("/painel?sem_permissao=1");
  return u;
}

/**
 * "tudo": edita todos os itens. "meusGrupos": líder de grupo, só os itens dos grupos que lidera.
 * Super admin edita tudo. Secretaria: agenda inteira. Líder: o próprio grupo e os eventos dele.
 */
export type Escopo = "tudo" | "meusGrupos";

/** Coluna que liga o item ao grupo, usada para limitar o líder. */
const COLUNA_GRUPO: Record<string, string> = { eventos: "grupo_id", grupos: "id", cursos: "trilha_id", modulos: "curso_id", aulas: "curso_id", atividades: "area_id" };
/** O que o líder não mexe no próprio grupo/evento. */
const ESCONDIDO_DO_LIDER: Record<string, string[]> = { grupos: ["slug", "tipo", "ordem", "status", "demo"], eventos: ["demo"], cursos: ["destaque_home", "demo"] };

/** Para o líder e o professor de área: ids que ele pode mexer em cada seção (grupos, ou a escola e os cursos dos grupos dele). */
async function idsDoLider(u: Usuario, slug: string): Promise<string[]> {
  if (slug === "grupos" || slug === "eventos") return u.gruposLiderados;
  const db = await bancoLivre();
  if (slug === "atividades") {
    const { data: doGrupo } = await db.from("areas_ensino").select("id").in("grupo_id", u.gruposLiderados);
    return [...new Set([...u.areasEnsino, ...((doGrupo ?? []) as { id: string }[])].map((a) => a.id))];
  }
  const meus = [...new Set([...u.gruposLiderados, ...u.areasEnsino.flatMap((a) => a.grupo_id ?? [])])];
  const { data: escolas } = await db.from("trilhas").select("id").eq("categoria", "grupos").in("grupo_id", meus);
  const trilhas = ((escolas ?? []) as { id: string }[]).map((t) => t.id);
  if (slug === "cursos") return trilhas;
  const { data: cursos } = await db.from("cursos").select("id").in("trilha_id", trilhas);
  // Inglês, Cidadania...: a área cuida das aulas de um curso só
  return [...((cursos ?? []) as { id: string }[]).map((c) => c.id), ...u.areasEnsino.flatMap((a) => a.curso_id ?? [])];
}

export function escopoDe(u: Usuario, e: Entidade): Escopo | null {
  if (e.somenteAdmin) return u.eAdmin ? "tudo" : null;
  if (u.eEditor) return "tudo";
  if ((e.slug.includes("quiz") || ["trilhas", "cursos", "modulos", "aulas", "atividades"].includes(e.slug)) && u.eProfessor) return "tudo";
  if ((e.slug === "eventos" || e.slug === "galerias") && u.eSecretaria) return "tudo";
  if (COLUNA_GRUPO[e.slug] && u.eLider) return "meusGrupos";
  // Professor de área: só as atividades e os cursos dela, nunca a página do grupo nem a agenda
  if (["cursos", "modulos", "aulas", "atividades"].includes(e.slug) && u.areasEnsino.length) return "meusGrupos";
  return null;
}

/** Confere a permissão e diz o que a pessoa pode fazer nesta seção. */
export async function exigirAcesso(e: Entidade) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel");
  const escopo = escopoDe(u, e);
  if (!escopo) redirect("/painel?sem_permissao=1");
  const lider = escopo === "meusGrupos";
  const escondidos = lider ? (ESCONDIDO_DO_LIDER[e.slug] ?? []) : [];
  return {
    u,
    escopo,
    campos: e.campos.filter((c) => !escondidos.includes(c.nome)),
    podeCriar: e.podeCriar !== false && !(lider && e.slug === "grupos"),
    podeApagar: e.podeApagar !== false && !(lider && e.slug === "grupos"),
    /** Para o líder: só itens destes grupos. */
    restrito: lider ? { coluna: COLUNA_GRUPO[e.slug], valores: await idsDoLider(u, e.slug) } : null,
  };
}
export type Acesso = Awaited<ReturnType<typeof exigirAcesso>>;

/** O item pertence a um grupo que o líder cuida? (Sem restrição, sempre sim.) */
export function itemPermitido(a: Acesso, r: Registro | null) {
  if (!a.restrito || !r) return true;
  return a.restrito.valores.includes(String(r[a.restrito.coluna] ?? ""));
}

/** Coluna da miniatura na lista, se a seção tiver imagem. */
export const colunaImagem = (e: Entidade) => ["arte_url", "foto_url", "capa_url"].find((n) => e.campos.some((c) => c.nome === n));

export function colunasLista(e: Entidade) {
  const nomes = new Set(e.campos.map((c) => c.nome));
  const cols = new Set<string>([...chaveDe(e), e.titulo, e.ordem.coluna]);
  if (e.subtitulo) cols.add(e.subtitulo);
  for (const c of ["slug", "status", "demo", "nivel"]) if (nomes.has(c)) cols.add(c);
  const img = colunaImagem(e);
  if (img) cols.add(img);
  if (e.slug === "pregacoes") cols.add("midia_id"); // capa do YouTube na lista
  if (chaveDe(e).includes("id")) cols.add("id");
  cols.delete("criado_em");
  if (e.ordem.coluna === "criado_em") cols.add("criado_em");
  return [...cols].join(", ");
}

export async function lerLista(e: Entidade, filtro?: { coluna: string; valor: string }, busca?: string, restrito?: { coluna: string; valores: string[] } | null) {
  const db = await bancoLivre();
  let q = db.from(e.tabela).select(colunasLista(e)).order(e.ordem.coluna, { ascending: e.ordem.asc ?? true }).limit(300);
  if (restrito) q = q.in(restrito.coluna, restrito.valores.length ? restrito.valores : ["00000000-0000-0000-0000-000000000000"]);
  if (filtro) q = q.eq(filtro.coluna, filtro.valor);
  if (busca) q = q.ilike(e.titulo, `%${busca}%`);
  const { data, error } = await q;
  return { linhas: (data ?? []) as unknown as Registro[], erro: error?.message };
}

/** Filtro pela chave (id, ou chave composta "a~b"). Tipo solto: a tabela é escolhida em tempo de execução. */
type Consulta = PromiseLike<{ data: unknown; error: { message: string } | null }> & {
  eq(c: string, v: string): Consulta;
  maybeSingle(): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};
export function filtrarPorChave(consulta: unknown, e: Entidade, id: string): Consulta {
  let q = consulta as Consulta;
  const partes = id.split("~");
  chaveDe(e).forEach((k, i) => {
    q = q.eq(k, partes[i]);
  });
  return q;
}

export async function lerRegistro(e: Entidade, id: string): Promise<Registro | null> {
  const db = await bancoLivre();
  if (e.leituraEspecial === "aula") {
    const { data: base } = await db.from("aulas").select("id, modulo_id, curso_id, slug, titulo, duracao_seg, aberta, ordem, midia_provedor").eq("id", id).maybeSingle();
    if (!base) return null;
    const { data: extra } = await db.rpc("conteudo_aula", { p_aula: id }).maybeSingle();
    return { ...(extra as Registro | null), ...(base as Registro) };
  }
  if (e.leituraEspecial === "quizPergunta") {
    const { data: base } = await db.from("quiz_perguntas").select("id, quiz_id").eq("id", id).maybeSingle();
    if (!base) return null;
    const { data } = await db.rpc("quiz_perguntas_equipe", { p_quiz: (base as Registro).quiz_id });
    return ((data ?? []) as Registro[]).find((p) => p.id === id) ?? null;
  }
  const { data } = await filtrarPorChave(db.from(e.tabela).select("*"), e, id).maybeSingle();
  return (data as Registro) ?? null;
}

export async function opcoesRelacao(c: Campo, soIds?: string[]) {
  if (!c.relacao) return [];
  const db = await bancoLivre();
  let q = db.from(c.relacao.tabela).select(c.relacao.colunas).limit(500);
  if (soIds) q = q.in("id", soIds.length ? soIds : ["00000000-0000-0000-0000-000000000000"]);
  if (c.relacao.ordem) q = q.order(c.relacao.ordem);
  const { data } = await q;
  return ((data ?? []) as unknown as Registro[]).map((r) => [String(r.id), c.relacao!.rotulo(r)] as [string, string]);
}

// ---------------------------------------------------------------- datas em Brasília
const FUSO = "America/Sao_Paulo";

/** ISO → "AAAA-MM-DDTHH:mm" no horário de Brasília (para o campo datetime-local). */
export function isoParaLocal(iso: unknown) {
  if (!iso) return "";
  const d = new Date(String(iso));
  if (isNaN(d.getTime())) return "";
  const data = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d);
  const hora = new Intl.DateTimeFormat("en-GB", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  return `${data}T${hora}`;
}

/** "AAAA-MM-DDTHH:mm" de Brasília → ISO. Brasília não tem horário de verão desde 2019 (UTC-3). */
export const localParaIso = (v: string) => (v ? new Date(`${v}:00-03:00`).toISOString() : null);

export function textoDaLista(e: Entidade, r: Registro, coluna?: string) {
  if (!coluna) return "";
  const v = r[coluna];
  if (v == null) return "";
  if (Array.isArray(v)) return v.join(", ");
  if (coluna === "inicio" || coluna === "fim") {
    return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, dateStyle: "medium", timeStyle: "short" }).format(new Date(String(v)));
  }
  return String(v);
}

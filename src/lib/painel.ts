import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { chaveDe, type Campo, type Entidade } from "@/config/painel";

export type Registro = Record<string, unknown>;

/** Cliente sem tipos para tabelas escolhidas em tempo de execução (o RLS continua valendo). */
export async function bancoLivre() {
  return (await criarClienteServidor()) as unknown as SupabaseClient;
}

/** Quem pode editar conteúdo: editor ou admin. */
export async function exigirEditor(entidade?: Entidade) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel");
  const pode = u.eAdmin || u.papeis.includes("editor") || (entidade?.slug.startsWith("quiz") && u.papeis.includes("instrutor"));
  if (!pode) redirect("/painel?sem_permissao=1");
  if (entidade?.somenteAdmin && !u.eAdmin) redirect("/painel?sem_permissao=1");
  return u;
}

export function colunasLista(e: Entidade) {
  const nomes = new Set(e.campos.map((c) => c.nome));
  const cols = new Set<string>([...chaveDe(e), e.titulo, e.ordem.coluna]);
  if (e.subtitulo) cols.add(e.subtitulo);
  for (const c of ["slug", "status", "demo", "nivel"]) if (nomes.has(c)) cols.add(c);
  if (chaveDe(e).includes("id")) cols.add("id");
  cols.delete("criado_em");
  if (e.ordem.coluna === "criado_em") cols.add("criado_em");
  return [...cols].join(", ");
}

export async function lerLista(e: Entidade, filtro?: { coluna: string; valor: string }, busca?: string) {
  const db = await bancoLivre();
  let q = db.from(e.tabela).select(colunasLista(e)).order(e.ordem.coluna, { ascending: e.ordem.asc ?? true }).limit(300);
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

export async function opcoesRelacao(c: Campo) {
  if (!c.relacao) return [];
  const db = await bancoLivre();
  let q = db.from(c.relacao.tabela).select(c.relacao.colunas).limit(500);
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

import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound, redirect } from "next/navigation";
import { MontarEscala } from "@/components/painel/montar-escala";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container } from "@/components/ui";
import { apagarEscala } from "@/lib/acoes/escalas";
import { usuarioAtual } from "@/lib/auth";
import { hojeChave } from "@/lib/calendario";
import { siteUrl } from "@/lib/dados";
import { funcoesPadrao, type Linha, type Material } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Montar escala" };

const uuid = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null);

export default async function Montar({ searchParams }: PageProps<"/painel/escalas/montar">) {
  const sp = await searchParams;
  const id = uuid(sp.id);
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/escalas");
  const db = await criarClienteServidor();
  const { data: e } = id ? await db.from("escalas").select("id, grupo_id, titulo, data, hora, observacao, materiais, escala_itens(funcao, nome, user_id, ordem), escala_respostas(user_id, vai)").eq("id", id).order("ordem", { referencedTable: "escala_itens" }).maybeSingle() : { data: null };
  if (id && !e) notFound();
  const grupoId = e?.grupo_id ?? uuid(sp.grupo);
  if (!grupoId) redirect("/painel/escalas");
  if (!u.eAdmin && !u.gruposEscala.includes(grupoId)) redirect("/painel?sem_permissao=1");

  const [{ data: g }, { data: contas }, { data: outras }, { data: ocupacao }] = await Promise.all([
    db.from("grupos").select("nome, slug, tipo").eq("id", grupoId).maybeSingle(),
    db.rpc("pessoas_da_escala", { p_grupo: grupoId }),
    db.from("escalas").select("id, titulo, data, atualizado_em, escala_itens(funcao, nome, user_id, ordem)").eq("grupo_id", grupoId).order("data", { ascending: false }).order("ordem", { referencedTable: "escala_itens" }).limit(30),
    db.rpc("ocupacao_das_pessoas", { p_grupo: grupoId }),
  ]);
  if (!g) notFound();
  const anteriores = (outras ?? []).filter((x) => x.id !== id);
  // Quem não tem conta, mas já foi escalado, também vira nome para tocar
  const nomes = new Map((contas ?? []).map((p) => [p.nome.toLocaleLowerCase("pt-BR"), 1]));
  const pessoas: { user_id: string | null; nome: string }[] = [...(contas ?? [])];
  for (const { nome, user_id } of anteriores.flatMap((x) => x.escala_itens)) {
    const chave = nome.trim().toLocaleLowerCase("pt-BR");
    if (!chave || user_id || nomes.has(chave)) continue;
    nomes.set(chave, 1);
    pessoas.push({ user_id: null, nome: nome.trim() });
  }
  pessoas.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const texto = (v: unknown, r: RegExp) => (typeof v === "string" && r.test(v) ? v : null);
  const data = e?.data ?? texto(sp.dia, /^\d{4}-\d{2}-\d{2}$/) ?? hojeChave();
  const titulo = e?.titulo ?? (typeof sp.titulo === "string" ? sp.titulo.slice(0, 120) : "");
  const limpa = (l: Linha[]): Linha[] => l.map(({ funcao, nome, user_id }) => ({ funcao, nome, user_id }));
  // Escala nova começa com as funções da última que o líder mexeu
  const recente = [...anteriores].sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em))[0]?.escala_itens.map((i) => i.funcao).filter(Boolean) ?? [];
  const linhas = e ? limpa(e.escala_itens) : (recente.length ? recente : funcoesPadrao(g.slug, g.tipo)).map((funcao) => ({ funcao, nome: "", user_id: null }));
  // Para copiar: de preferência a do mesmo culto (domingo de manhã copia domingo de manhã)
  const comGente = anteriores.filter((x) => x.escala_itens.some((i) => i.nome));
  const copia = comGente.find((x) => x.titulo === titulo) ?? comGente[0];

  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <Link href={`/painel/escalas?grupo=${grupoId}&mes=${data.slice(0, 7)}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        ← Cultos do mês
      </Link>
      <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide">Escala: {g.nome}</h1>
      <MontarEscala
        ocupacao={ocupacao ?? []}
        id={e?.id ?? null}
        site={siteUrl()}
        grupoId={grupoId}
        pessoas={pessoas}
        respostas={Object.fromEntries((e?.escala_respostas ?? []).map((r) => [r.user_id, r.vai]))}
        copia={copia ? { titulo: copia.titulo, data: copia.data, linhas: limpa(copia.escala_itens) } : null}
        inicial={{ titulo, data, hora: e ? e.hora : texto(sp.hora, /^\d{2}:\d{2}$/), observacao: e?.observacao ?? null, grupo: g.nome, linhas, materiais: (e?.materiais ?? []) as Material[] }}
      />
      {e && (
        <form action={apagarEscala} className="mt-10">
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="grupo" value={grupoId} />
          <BotaoConfirmar pergunta="Apagar esta escala? Os avisos dela somem e não dá para desfazer." className="min-h-11 font-semibold text-vermelho underline underline-offset-4">
            Apagar esta escala
          </BotaoConfirmar>
        </form>
      )}
    </Container>
  );
}

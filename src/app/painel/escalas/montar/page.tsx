import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound, redirect } from "next/navigation";
import { MontarEscala } from "@/components/painel/montar-escala";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container } from "@/components/ui";
import { apagarEscala } from "@/lib/acoes/escalas";
import { usuarioAtual } from "@/lib/auth";
import { hojeChave } from "@/lib/calendario";
import { funcoesPadrao } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Montar escala" };

const uuid = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null);

export default async function Montar({ searchParams }: PageProps<"/painel/escalas/montar">) {
  const sp = await searchParams;
  const id = uuid(sp.id);
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/escalas");
  const db = await criarClienteServidor();
  const { data: e } = id ? await db.from("escalas").select("id, grupo_id, titulo, data, hora, observacao, escala_itens(funcao, nome, user_id, ordem)").eq("id", id).order("ordem", { referencedTable: "escala_itens" }).maybeSingle() : { data: null };
  if (id && !e) notFound();
  const grupoId = e?.grupo_id ?? uuid(sp.grupo);
  if (!grupoId) redirect("/painel/escalas");
  if (!u.eEditor && !u.gruposEscala.includes(grupoId)) redirect("/painel?sem_permissao=1");

  const [{ data: g }, { data: pessoas }, { data: ultima }] = await Promise.all([
    db.from("grupos").select("nome, slug, tipo").eq("id", grupoId).maybeSingle(),
    db.rpc("pessoas_da_escala", { p_grupo: grupoId }),
    // Escala nova começa com as funções da última, para o líder não renomear toda vez
    e ? Promise.resolve({ data: null }) : db.from("escalas").select("escala_itens(funcao, ordem)").eq("grupo_id", grupoId).order("atualizado_em", { ascending: false }).order("ordem", { referencedTable: "escala_itens" }).limit(1).maybeSingle(),
  ]);
  if (!g) notFound();
  const anteriores = ultima?.escala_itens.map((i) => i.funcao).filter(Boolean) ?? [];
  const texto = (v: unknown, r: RegExp) => (typeof v === "string" && r.test(v) ? v : null);
  const data = e?.data ?? texto(sp.dia, /^\d{4}-\d{2}-\d{2}$/) ?? hojeChave();
  const linhas = e ? e.escala_itens.map(({ funcao, nome, user_id }) => ({ funcao, nome, user_id })) : (anteriores.length ? anteriores : funcoesPadrao(g.slug, g.tipo)).map((funcao) => ({ funcao, nome: "", user_id: null }));

  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <Link href={`/painel/escalas?grupo=${grupoId}&mes=${data.slice(0, 7)}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        ← Calendário da escala
      </Link>
      <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide">Escala: {g.nome}</h1>
      <MontarEscala
        id={e?.id ?? null}
        grupoId={grupoId}
        pessoas={pessoas ?? []}
        inicial={{ titulo: e?.titulo ?? (typeof sp.titulo === "string" ? sp.titulo.slice(0, 120) : ""), data, hora: e ? e.hora : texto(sp.hora, /^\d{2}:\d{2}$/), observacao: e?.observacao ?? null, grupo: g.nome, linhas }}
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

import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { mudarEstadoConversa } from "@/lib/acoes/conversas";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { FioConversa } from "@/components/conversa";
import { ESTADOS_CONVERSA, tipoConversa } from "@/lib/conversas";

export const metadata: Metadata = { title: "Conversa" };

export default async function ConversaPainel({ params, searchParams }: PageProps<"/painel/mensagens/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?voltar=/painel/mensagens/${id}`);
  if (!(u.eAdmin || u.eSecretaria || u.eLider)) redirect("/painel?sem_permissao=1");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await criarClienteServidor();
  const { data: c } = await db.from("conversas").select("id, user_id, tipo, assunto, status, criado_em, grupo_id, grupos(nome)").eq("id", id).maybeSingle();
  // Quem lidera não abre por aqui a conversa que ele mesmo começou com outra pessoa da igreja
  if (!c || !(u.eSecretaria || (c.grupo_id && u.gruposLiderados.includes(c.grupo_id)))) notFound();
  const [{ data: msgs }, { data: nomes }] = await Promise.all([
    db.from("conversa_mensagens").select("id, texto, da_igreja, criado_em").eq("conversa_id", id).order("criado_em"),
    db.rpc("nomes_de_quem_procurou"),
    db.rpc("marcar_conversa_lida", { p_conversa: id }),
  ]);
  const t = tipoConversa(c.tipo);
  const encerrada = c.status === "encerrada";

  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <Link href="/painel/mensagens" className="text-sm font-semibold text-apagado">
        ← Linha privada
      </Link>
      <p className="mt-3 text-xs font-bold uppercase tracking-widest text-apagado">
        {c.grupos?.nome ?? t.rotulo} · {ESTADOS_CONVERSA[c.status]}
      </p>
      <h1 className="notranslate mt-1 text-2xl font-bold leading-tight" translate="no">
        {c.assunto}
      </h1>
      <p className="notranslate text-sm text-apagado" translate="no">
        De {nomes?.find((n) => n.user_id === c.user_id)?.nome ?? "pessoa cadastrada"}
      </p>
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      <div className="mt-6">
        <FioConversa conversa={c.id} mensagens={msgs ?? []} ladoIgreja encerrada={encerrada} />
      </div>
      <form action={mudarEstadoConversa} className="mt-6 border-t border-linha pt-4">
        <input type="hidden" name="conversa" value={c.id} />
        <input type="hidden" name="estado" value={encerrada ? "aberta" : "encerrada"} />
        <button className="min-h-11 rounded-full border border-linha px-5 text-sm font-semibold">{encerrada ? "Reabrir conversa" : "Encerrar conversa"}</button>
      </form>
    </Container>
  );
}

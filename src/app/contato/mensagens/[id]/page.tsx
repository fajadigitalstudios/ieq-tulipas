import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { FioConversa } from "@/components/conversa";
import { ESTADOS_CONVERSA, tipoConversa } from "@/lib/conversas";

export const metadata: Metadata = { title: "Conversa com a igreja", robots: { index: false } };

export default async function MinhaConversa({ params, searchParams }: PageProps<"/contato/mensagens/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?voltar=/contato/mensagens/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await criarClienteServidor();
  const { data: c } = await db.from("conversas").select("id, tipo, assunto, status, user_id, grupos(nome)").eq("id", id).maybeSingle();
  if (!c || c.user_id !== u.id) notFound();
  const [{ data: msgs }] = await Promise.all([
    db.from("conversa_mensagens").select("id, texto, da_igreja, criado_em").eq("conversa_id", id).order("criado_em"),
    db.rpc("marcar_conversa_lida", { p_conversa: id }),
  ]);
  const t = tipoConversa(c.tipo);

  return (
    <Container className="max-w-2xl py-8 sm:py-12">
      <Link href="/contato/mensagens" className="text-sm font-semibold text-apagado">
        ← Linha privada
      </Link>
      <p className="mt-3 text-sm font-bold text-apagado">
        {t.rotulo} {c.grupos && `· ${c.grupos.nome} `}· {ESTADOS_CONVERSA[c.status]}
      </p>
      <h1 className="notranslate mt-1 text-2xl font-bold leading-tight" translate="no">
        {c.assunto}
      </h1>
      {sp.ok && <Aviso tipo="ok">Recebemos! A resposta chega aqui e no sininho do site. Além de você, só {t.leem} leem esta conversa.</Aviso>}
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
      <div className="mt-6">
        <FioConversa conversa={c.id} mensagens={msgs ?? []} ladoIgreja={false} encerrada={c.status === "encerrada"} />
      </div>
    </Container>
  );
}

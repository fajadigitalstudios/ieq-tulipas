import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { ESTADOS_CONVERSA, TIPOS_CONVERSA, quandoConversa, tipoConversa } from "@/lib/conversas";

export const metadata: Metadata = { title: "Linha privada com a igreja", robots: { index: false } };

export default async function MinhasConversas() {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/contato/mensagens");
  const db = await criarClienteServidor();
  const { data } = await db.from("conversas").select("id, tipo, assunto, status, nova_para_pessoa, atualizado_em, grupos(nome)").eq("user_id", u.id).order("atualizado_em", { ascending: false });

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Link href="/contato" className="text-sm font-semibold text-apagado">
        ← Contato
      </Link>
      <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide">Linha privada</h1>
      <p className="mt-2 text-apagado">Fale com o líder, com o pastor ou com a secretaria. Só você e quem vai responder veem a conversa.</p>

      <h2 className="mt-8 font-bold">Começar uma conversa</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {Object.entries(TIPOS_CONVERSA).map(([k, t]) => (
          <li key={k}>
            <Link href={`/contato/mensagens/nova?tipo=${k}`} className={`flex h-full gap-3 rounded-3xl p-4 transition active:scale-[0.98] ${t.cor}`}>
              <Icone nome={t.icone} className="h-7 w-7 shrink-0" />
              <span>
                <span className="block font-bold text-texto">{t.rotulo}</span>
                <span className="block text-sm text-texto/75">{t.texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-bold">Suas conversas</h2>
      {!data?.length ? (
        <p className="mt-2 text-apagado">Nenhuma ainda.</p>
      ) : (
        <ul className="notranslate mt-3 divide-y divide-linha border-y border-linha" translate="no">
          {data.map((c) => (
            <li key={c.id}>
              <Link href={`/contato/mensagens/${c.id}`} className="flex items-center gap-3 p-4">
                <Icone nome={tipoConversa(c.tipo).icone} className="h-5 w-5 shrink-0 text-apagado" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.assunto}</span>
                  <span className="text-xs text-apagado">
                    {tipoConversa(c.tipo).rotulo} {c.grupos && `· ${c.grupos.nome} `}· {ESTADOS_CONVERSA[c.status]} · {quandoConversa(c.atualizado_em)}
                  </span>
                </span>
                {c.nova_para_pessoa && <span className="rounded-full bg-vermelho px-2 py-0.5 text-xs font-bold text-white">Nova resposta</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}

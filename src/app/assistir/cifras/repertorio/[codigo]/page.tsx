import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { CartaoLouvor } from "@/components/lista-louvores";
import { Container, TopoPagina, Vazio } from "@/components/ui";
import type { Louvor } from "@/lib/louvores";

export const metadata: Metadata = { title: "Repertório", robots: { index: false } };

/** A banda abre pelo link que o líder mandou, sem precisar entrar na conta. */
export default async function Repertorio({ params }: PageProps<"/assistir/cifras/repertorio/[codigo]">) {
  const { codigo } = await params;
  if (!/^[0-9a-f]{12}$/.test(codigo)) notFound();
  const db = await criarClienteServidor();
  const { data } = await db.rpc("ver_repertorio", { p_codigo: codigo });
  const r = data as { titulo: string; data: string | null; louvores: (Louvor & { obs: string | null })[] } | null;
  if (!r) notFound();
  const dia = r.data ? new Date(`${r.data}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : null;
  return (
    <>
      <TopoPagina titulo={r.titulo} resumo={dia ? `Repertório de ${dia}` : "Repertório do culto"} voltar={{ href: "/assistir/cifras", rotulo: "Letras dos louvores" }} />
      <Container className="max-w-3xl py-6 sm:py-10">
        {r.louvores.length ? (
          <ul className="grid gap-3">
            {r.louvores.map((l, i) => (
              <CartaoLouvor key={i} l={l} numero={i + 1} obs={l.obs} />
            ))}
          </ul>
        ) : (
          <Vazio>O líder ainda não colocou os louvores.</Vazio>
        )}
      </Container>
    </>
  );
}

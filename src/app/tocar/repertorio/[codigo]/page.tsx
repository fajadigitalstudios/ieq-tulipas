import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { LinhaLouvor } from "@/components/lista-louvores";
import { Container, TopoPagina, Vazio } from "@/components/ui";
import type { Louvor } from "@/lib/louvores";

export const metadata: Metadata = { title: "Repertório", robots: { index: false } };

/** A banda abre pelo link que o líder mandou, sem precisar entrar na conta. */
export default async function Repertorio({ params }: PageProps<"/tocar/repertorio/[codigo]">) {
  const { codigo } = await params;
  if (!/^[0-9a-f]{12}$/.test(codigo)) notFound();
  const db = await criarClienteServidor();
  const { data } = await db.rpc("ver_repertorio", { p_codigo: codigo });
  const r = data as { titulo: string; data: string | null; louvores: (Louvor & { obs: string | null })[] } | null;
  if (!r) notFound();
  const dia = r.data ? new Date(`${r.data}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : null;
  return (
    <>
      <TopoPagina cor="azul" titulo={r.titulo} resumo={dia ? `Repertório de ${dia}` : "Repertório do culto"} voltar={{ href: "/tocar", rotulo: "Aprenda a tocar e cantar" }} />
      <Container className="max-w-3xl py-6 sm:py-10">
        {r.louvores.length ? (
          <ul>
            {r.louvores.map((l, i) => (
              <LinhaLouvor key={i} l={l} numero={i + 1} obs={l.obs} />
            ))}
          </ul>
        ) : (
          <Vazio>O líder ainda não colocou os louvores.</Vazio>
        )}
      </Container>
    </>
  );
}

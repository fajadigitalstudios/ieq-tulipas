import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/link";
import { Container, Selo, Vazio } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { proximosEventos } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { hora, rotuloDia } from "@/lib/tempo";

export const metadata: Metadata = { title: "Roteiro do culto" };

export default async function Roteiros() {
  const u = await usuarioAtual();
  if (!u?.eRoteiro) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const eventos = await proximosEventos(12);
  const { data } = await db.from("roteiros").select("evento_id").in("evento_id", eventos.map((e) => e.id));
  const prontos = new Set(data?.map((r) => r.evento_id));
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Roteiro do culto" resumo="A ordem do culto e quem faz cada parte. Só os pastores, a Mídia e a Sonoplastia veem e mudam." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="amarelo" icone="relogio" />
      {eventos.length ? (
        <ul className="mt-6 space-y-3">
          {eventos.map((e) => (
            <li key={e.id}>
              <Link href={`/painel/roteiro/${e.id}`} className="flex min-h-16 items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-suave p-4 hover:bg-linha sm:p-5">
                <span className="min-w-0">
                  <span className="block break-words text-lg font-bold leading-tight">{e.titulo}</span>
                  <span className="block first-letter:uppercase">{rotuloDia(e.inicio)}, {hora(e.inicio)}</span>
                </span>
                {prontos.has(e.id) ? <Selo cor="verde">pronto</Selo> : <span className="shrink-0 font-semibold underline underline-offset-4">Montar</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><Vazio>Nenhum culto na agenda.</Vazio></div>
      )}
    </Container>
  );
}

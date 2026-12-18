import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Subtitulo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { EnviarLink } from "@/components/painel/enviar-link";
import { MontarRepertorio, type RepertorioSalvo } from "@/components/painel/montar-repertorio";
import { louvoresPublicados } from "@/lib/louvores";
import { siteUrl } from "@/lib/dados";

export const metadata: Metadata = { title: "Repertório do culto" };

export default async function PainelRepertorio({ searchParams }: PageProps<"/painel/repertorio">) {
  const sp = await searchParams;
  const db = await criarClienteServidor();
  const { data: pode } = await db.rpc("monta_repertorio");
  if (!pode) redirect("/painel?sem_permissao=1");
  const [{ data }, louvores] = await Promise.all([db.from("repertorios").select("id, codigo, titulo, data, itens").order("criado_em", { ascending: false }).limit(30), louvoresPublicados()]);
  const lista = data ?? [];
  const editando = lista.find((r) => r.id === sp.editar);
  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <Subtitulo>Repertório do culto</Subtitulo>
      <p className="mt-1 text-apagado">Monte a lista e mande o link para a banda. Cada um abre a letra e a cifra no celular, sem precisar entrar na conta.</p>
      {sp.salvo && (
        <div className="mt-4">
          <Aviso tipo="ok">Repertório salvo. Agora é só mandar o link para a banda.</Aviso>
        </div>
      )}
      <div className="mt-5">
        <MontarRepertorio key={editando?.id ?? `novo-${lista.length}`} louvores={louvores} atual={editando as unknown as RepertorioSalvo | undefined} />
      </div>
      {!!lista.length && <h2 className="mb-3 mt-10 font-titulo text-3xl tracking-wide">Repertórios salvos</h2>}
      <ul className="space-y-3">
        {lista.map((r) => (
          <li key={r.id} className={`rounded-3xl border-2 p-4 ${r.id === sp.salvo ? "border-texto" : "border-linha"}`}>
            <p className="font-bold">{r.titulo}</p>
            <p className="text-sm text-apagado">
              {[r.data?.split("-").reverse().join("/"), `${(r.itens as unknown[]).length} ${(r.itens as unknown[]).length === 1 ? "louvor" : "louvores"}`].filter(Boolean).join(" · ")} ·{" "}
              <Link href={`/painel/repertorio?editar=${r.id}`} className="font-semibold underline underline-offset-4">
                Editar
              </Link>{" "}
              ·{" "}
              <Link href={`/assistir/cifras/repertorio/${r.codigo}`} className="font-semibold underline underline-offset-4">
                Ver
              </Link>
            </p>
            <EnviarLink url={`${siteUrl()}/assistir/cifras/repertorio/${r.codigo}`} texto={`Repertório: ${r.titulo}. Letra e cifra aqui:`} />
          </li>
        ))}
      </ul>
    </Container>
  );
}

import type { Metadata } from "next";
import { Container, TopoPagina } from "@/components/ui";
import { ListaLouvores } from "@/components/lista-louvores";
import { louvoresPublicados } from "@/lib/louvores";

export const metadata: Metadata = { title: "Letras dos louvores", description: "Louvores da igreja com a letra a um toque, para ler enquanto canta." };

export default async function Cifras() {
  const louvores = await louvoresPublicados();
  return (
    <>
      <TopoPagina titulo="Letras dos louvores" resumo="Escolha o louvor, abra a letra e cante junto." voltar={{ href: "/assistir", rotulo: "Assistir" }} />
      <Container className="py-6 sm:py-10">
        <ListaLouvores louvores={louvores} />
      </Container>
    </>
  );
}

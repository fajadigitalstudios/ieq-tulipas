import type { Metadata } from "next";
import { Container, TopoPagina } from "@/components/ui";
import { ListaLouvores } from "@/components/lista-louvores";
import { louvoresPublicados } from "@/lib/louvores";

export const metadata: Metadata = { title: "Letras e cifras", description: "Louvores para cantar e tocar, com a letra e a cifra a um toque." };

export default async function Cifras() {
  const louvores = await louvoresPublicados();
  return (
    <>
      <TopoPagina titulo="Letras e cifras" resumo="Escolha o louvor, abra a letra com a cifra e toque junto. As cifras abrem no Cifra Club, de graça." voltar={{ href: "/assistir", rotulo: "Assistir" }} />
      <Container className="py-6 sm:py-10">
        <ListaLouvores louvores={louvores} />
      </Container>
    </>
  );
}

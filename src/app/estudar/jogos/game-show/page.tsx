import type { Metadata } from "next";
import { Container, EmConstrucao, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Game show" };

export default function GameShow() {
  return (
    <>
      <TopoPagina titulo="Game show" resumo="Um quiz ao vivo para grupos: o líder mostra a pergunta na tela e todos respondem pelo celular." voltar={{ href: "/estudar/jogos", rotulo: "Jogos" }} />
      <Container className="py-10">
        <EmConstrucao
          etapa={2}
          titulo="Sala ao vivo"
          texto="O banco já está pronto (salas, código de entrada, respostas e pontos). Na etapa 2 entra a tela do líder e a tela do jogador em tempo real."
        />
      </Container>
    </>
  );
}

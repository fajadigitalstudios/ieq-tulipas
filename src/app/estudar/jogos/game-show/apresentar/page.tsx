import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { TelaApresentador } from "@/components/game-show/apresentador";
import { SoNoNavegador } from "@/components/game-show/so-no-navegador";

export const metadata: Metadata = { title: "Game Show · Apresentar", robots: { index: false } };

export default async function Apresentar() {
  if (!(await usuarioAtual())) redirect("/entrar?voltar=/estudar/jogos/game-show/apresentar");
  return (
    <div className="min-h-dvh bg-gradient-to-br from-zinc-950 via-violet-950 to-zinc-950 text-white">
      <Container className="py-6 sm:py-8">
        <SoNoNavegador>
          <TelaApresentador />
        </SoNoNavegador>
      </Container>
    </div>
  );
}

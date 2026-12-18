import type { Metadata } from "next";
import { TelaJogador } from "@/components/game-show/jogador";
import { SoNoNavegador } from "@/components/game-show/so-no-navegador";

export const metadata: Metadata = { title: "Game Show · Jogar", robots: { index: false } };

export default function Jogar() {
  return (
    <div className="bg-gradient-to-b from-violet-950 to-zinc-950 text-white">
      <SoNoNavegador>
        <TelaJogador />
      </SoNoNavegador>
    </div>
  );
}

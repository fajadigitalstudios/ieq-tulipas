import type { Metadata } from "next";
import { ProjetoDeVida } from "@/components/projeto-de-vida";

export const metadata: Metadata = { title: "Projeto de vida cristão para preencher e baixar", description: "Monte seu projeto de vida com Deus, área por área, e salve em PDF. Grátis e online." };

export default function Pagina() {
  return <ProjetoDeVida />;
}

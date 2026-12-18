import type { Metadata } from "next";
import { ProjetoDeVida } from "@/components/projeto-de-vida";

export const metadata: Metadata = { title: "Projeto de vida", description: "Monte seu projeto de vida com Deus e salve em PDF." };

export default function Pagina() {
  return <ProjetoDeVida />;
}

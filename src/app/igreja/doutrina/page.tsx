import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "O que cremos", description: "No que crê a Igreja do Evangelho Quadrangular Tulipas, em Jundiaí." };

export default function Doutrina() {
  return <PaginaCms icone="cruz" slug="doutrina" voltar={{ href: "/igreja", rotulo: "Igreja" }} />;
}

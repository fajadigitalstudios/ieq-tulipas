import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "Nossos valores" };

export default function Valores() {
  return <PaginaCms icone="coracao" slug="valores" voltar={{ href: "/igreja", rotulo: "Igreja" }} />;
}

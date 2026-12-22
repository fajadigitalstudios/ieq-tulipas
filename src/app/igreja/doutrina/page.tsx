import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "O que cremos" };

export default function Doutrina() {
  return <PaginaCms icone="cruz" slug="doutrina" voltar={{ href: "/igreja", rotulo: "Igreja" }} />;
}

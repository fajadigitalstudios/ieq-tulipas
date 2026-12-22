import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "Termos de uso" };

/** Texto editável no painel: Conteúdo → Páginas → termos. */
export default function Pagina() {
  return <PaginaCms icone="documento" slug="termos" />;
}

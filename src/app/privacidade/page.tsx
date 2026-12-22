import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "Política de privacidade" };

/** Texto editável no painel: Conteúdo → Páginas → privacidade. */
export default function Pagina() {
  return <PaginaCms icone="cadeado" slug="privacidade" />;
}

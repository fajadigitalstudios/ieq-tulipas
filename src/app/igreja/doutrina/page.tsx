import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";

export const metadata: Metadata = { title: "No que crê a Igreja Quadrangular", description: "No que crê a Igreja do Evangelho Quadrangular: Jesus salva, batiza com o Espírito Santo, cura e breve voltará. Doutrina explicada pela IEQ Tulipas." };

export default function Doutrina() {
  return <PaginaCms icone="cruz" slug="doutrina" voltar={{ href: "/igreja", rotulo: "Igreja" }} />;
}

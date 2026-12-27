"use client";

import { usePathname } from "next/navigation";
import { TODAS_AS_AREAS } from "@/config/areas";

const PARTES = new Map<string, string>([["/estudar", "Estudar"], ["/igreja", "Igreja"], ["/kids/professor", "Aulas prontas"], ["/kids/jogos", "Jogos infantis"], ...TODAS_AS_AREAS.map(([h, , nome]) => [h, nome] as const)]);

/** O caminho da página (Início › Estudar › Bíblia) para o Google mostrar no resultado. Só entra o que tem nome certo. */
export function CaminhoGoogle({ url }: { url: string }) {
  const p = usePathname();
  const itens = p.split("/").map((_, i, a) => a.slice(0, i + 1).join("/")).filter((h) => PARTES.has(h));
  if (!itens.length) return null;
  const lista = ["", ...itens].map((h, i) => ({ "@type": "ListItem", position: i + 1, name: PARTES.get(h) ?? "Início", item: url + h }));
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: lista }) }} />;
}

import { NextResponse, type NextRequest } from "next/server";
import { totalCapitulos } from "@/lib/biblia";
import { acharLivro } from "@/lib/referencia";

export function GET(req: NextRequest) {
  const ref = (req.nextUrl.searchParams.get("ref") ?? "").trim().slice(0, 60);
  const m = ref.match(/^([1-3]?\s*[^\d:]+?)\s*(\d+)?(?:\s*[:.,\s]\s*(\d+))?\s*$/);
  const livro = m ? acharLivro(m[1]) : null;
  if (!livro) return NextResponse.redirect(new URL(`/estudar/biblia?nao=${encodeURIComponent(ref)}`, req.url));
  const cap = m?.[2] ? Math.min(Math.max(1, Number(m[2])), totalCapitulos(livro)) : null;
  const destino = cap ? `/estudar/biblia/${livro.slug}/${cap}${m?.[3] ? `#v${Number(m[3])}` : ""}` : `/estudar/biblia/${livro.slug}`;
  return NextResponse.redirect(new URL(destino, req.url));
}

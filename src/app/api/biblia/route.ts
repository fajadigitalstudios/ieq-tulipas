import { NextResponse, type NextRequest } from "next/server";
import { lerTrecho } from "@/lib/devocional";

/** Texto bíblico para a gaveta "Abrir Bíblia": /api/biblia?ref=João 3:16 (capítulo inteiro, versículos marcados). */
export async function GET(req: NextRequest) {
  const ref = (req.nextUrl.searchParams.get("ref") ?? "").trim().slice(0, 60);
  const trecho = ref ? await lerTrecho(ref, true) : null;
  if (!trecho) return NextResponse.json({ erro: "Não achei essa passagem." }, { status: 404 });
  return NextResponse.json(trecho, { headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } });
}

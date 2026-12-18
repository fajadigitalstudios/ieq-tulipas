import { lerPostInstagram } from "@/lib/instagram";

/** Checagem temporária: o servidor lê posts públicos fixos da igreja? */
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await Promise.all(["DhBLmmAkRLG", "DhBLbMjR-_b", "Dg4yOPYkVG7", "Dg4yExIRxps"].map((c) => lerPostInstagram(`https://www.instagram.com/p/${c}/`)));
  return Response.json(r.map((p) => p && { imagens: p.imagens.length, legenda: p.legenda.length, dia: p.postadoEm }));
}

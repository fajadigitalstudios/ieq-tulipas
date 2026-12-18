import { lerPostInstagram } from "@/lib/instagram";

/** Checagem temporária: o servidor consegue ler um post público fixo? */
export const dynamic = "force-dynamic";
export async function GET() {
  const p = await lerPostInstagram("https://www.instagram.com/p/BsOGulcndj-/");
  const r = p?.imagem ? await fetch(p.imagem).catch(() => null) : null;
  return Response.json({ imagem: !!p?.imagem, legenda: p?.legenda.length ?? 0, baixou: r?.status ?? null, tipo: r?.headers.get("content-type") ?? null });
}

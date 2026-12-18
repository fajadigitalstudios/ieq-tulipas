import { usuarioAtual } from "@/lib/auth";
import { baixarImagemInstagram } from "@/lib/instagram";

/** Mostra no painel uma imagem do Instagram (o navegador não consegue abrir direto). Só para a equipe. */
export async function GET(pedido: Request) {
  const u = await usuarioAtual();
  if (!u?.eEquipe) return new Response(null, { status: 403 });
  const img = await baixarImagemInstagram(new URL(pedido.url).searchParams.get("u") ?? "");
  if (!img) return new Response(null, { status: 404 });
  return new Response(img.dados, { headers: { "Content-Type": img.tipo, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" } });
}

import { novidadesDoSino } from "@/lib/novidades";

export const dynamic = "force-dynamic";

/** O sininho busca aqui depois que a página abre, para não atrasar nenhuma. */
export async function GET() {
  return Response.json(await novidadesDoSino(), { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
}

export const dynamic = "force-static";

/** Montado junto com o site: diz qual versão está no ar e quando ela saiu. */
export function GET() {
  return Response.json({ versao: process.env.NEXT_PUBLIC_VERSAO, quando: new Date().toISOString() });
}

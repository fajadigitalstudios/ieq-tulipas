import { type NextRequest } from "next/server";
import { icsEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Compromisso da pessoa logada para a agenda do celular. */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const db = await criarClienteServidor();
  const { data: s } = await db.auth.getClaims();
  const eu = s?.claims?.sub;
  if (!eu || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Entre na sua conta para ver a escala.", { status: 404 });
  const { data: e } = await db.from("escalas").select("id, titulo, data, hora, observacao, grupos(nome), escala_itens!inner(funcao)").eq("id", id).eq("escala_itens.user_id", eu).maybeSingle();
  if (!e) return new Response("Escala não encontrada.", { status: 404 });
  const ics = icsEscala({ ...e, grupo: e.grupos?.nome ?? "IEQ Tulipas", funcoes: [...new Set(e.escala_itens.map((i) => i.funcao))] }, new URL("/perfil/escalas", req.url).toString());
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="escala.ics"', "Cache-Control": "private, no-store" } });
}

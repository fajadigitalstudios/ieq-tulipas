import { type NextRequest } from "next/server";
import { eventoEscala } from "@/lib/escalas";
import { agendaIcs, alarme, carimbo, eventoDevocional, limpo } from "@/lib/ics";
import { antesValido, horaValida } from "@/lib/lembretes";
import { criarClienteServidor } from "@/lib/supabase/server";

/** A agenda que o celular assina: d = hora do devocional, c = minutos antes dos cultos, p = código das escalas da pessoa. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const link = (c: string) => new URL(c, req.url).toString();
  const hora = horaValida(q.get("d"));
  const minutos = Number(q.get("c"));
  const token = q.get("p");
  const db = await criarClienteServidor();
  const eventos: string[][] = [];
  if (hora) eventos.push(eventoDevocional(hora, link("/devocional")));

  if (antesValido(minutos)) {
    const { data, error } = await db.from("eventos").select("id, slug, titulo, inicio, fim, local").eq("status", "publicado").eq("visibilidade", "publico").gte("inicio", new Date(Date.now() - 86400_000).toISOString()).lte("inicio", new Date(Date.now() + 120 * 86400_000).toISOString()).order("inicio").limit(300);
    if (error) return new Response("Tente de novo daqui a pouco.", { status: 503 }); // vazio, o celular apagaria os cultos já guardados
    for (const e of data) {
      const ini = new Date(e.inicio);
      eventos.push([
        `UID:evento-${e.id}@ieq-tulipas`,
        `DTSTAMP:${carimbo(new Date())}`,
        `DTSTART:${carimbo(ini)}`,
        `DTEND:${carimbo(e.fim ? new Date(e.fim) : new Date(ini.getTime() + 90 * 60_000))}`,
        `SUMMARY:${limpo(e.titulo)}`,
        ...(e.local ? [`LOCATION:${limpo(e.local)}`] : []),
        `DESCRIPTION:${limpo(link(`/agenda/${e.slug}`))}`,
        `URL:${link(`/agenda/${e.slug}`)}`,
        ...alarme(`-PT${minutos}M`, e.titulo),
      ]);
    }
  }

  if (token && /^[0-9a-f-]{36}$/.test(token)) {
    const { data, error } = await db.rpc("escalas_da_agenda", { p_token: token });
    if (error) return new Response("Tente de novo daqui a pouco.", { status: 503 });
    for (const e of data as Parameters<typeof eventoEscala>[0][]) eventos.push(eventoEscala(e, link("/perfil/escalas")));
  }

  if (!eventos.length && !token) return new Response("Escolha o que você quer receber em /lembretes.", { status: 400 });
  return agendaIcs("IEQ Tulipas", eventos, q.has("baixar") ? "ieq-tulipas.ics" : undefined);
}

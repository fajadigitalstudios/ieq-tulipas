import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { hojeChave } from "@/lib/calendario";
import { criarClienteServidor } from "@/lib/supabase/server";
import { chaveDia } from "@/lib/tempo";

/** Faixa no alto do site para quem serve hoje ou amanhã. */
export async function AvisoEscala({ userId }: { userId: string }) {
  const hoje = hojeChave();
  const amanha = chaveDia(new Date(new Date(`${hoje}T12:00:00-03:00`).getTime() + 86_400_000));
  const db = await criarClienteServidor();
  const { data } = await db.from("escalas").select("data, hora, titulo, escala_itens!inner(funcao)").eq("escala_itens.user_id", userId).in("data", [hoje, amanha]).order("data").order("hora");
  if (!data?.length) return null;
  const e = data[0];
  const funcoes = [...new Set(e.escala_itens.map((i) => i.funcao).filter(Boolean))].join(", ");
  return (
    <Link href="/perfil/escalas" className="flex min-h-12 items-center justify-center gap-3 bg-texto px-4 py-2 text-fundo [--icone-corte:var(--texto)]">
      <Icone nome="sino" className="h-6 w-6 shrink-0" />
      <span className="leading-snug">
        <strong>{e.data === hoje ? "Hoje" : "Amanhã"} você está na escala</strong>
        {funcoes && `: ${funcoes}`}
        {e.hora && `, ${e.hora.slice(0, 5).replace(":", "h")}`}
        {data.length > 1 && ` (e mais ${data.length - 1})`}
      </span>
    </Link>
  );
}

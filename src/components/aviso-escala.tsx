import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { hojeChave } from "@/lib/calendario";
import { criarClienteServidor } from "@/lib/supabase/server";
import { chaveDia } from "@/lib/tempo";

/** Faixa no alto do site: escala que a pessoa ainda não abriu ou, depois, quem serve hoje ou amanhã. */
export async function AvisoEscala({ userId }: { userId: string }) {
  const hoje = hojeChave();
  const amanha = chaveDia(new Date(new Date(`${hoje}T12:00:00-03:00`).getTime() + 86_400_000));
  const db = await criarClienteServidor();
  const [{ data: novas }, { data: escalas }] = await Promise.all([
    db.from("avisos").select("texto, link").eq("user_id", userId).not("escala_id", "is", null).is("lido_em", null).order("criado_em", { ascending: false }),
    db.from("escalas").select("id, data, hora, titulo, escala_itens!inner(funcao), escala_respostas(vai)").eq("escala_itens.user_id", userId).eq("escala_respostas.user_id", userId).in("data", [hoje, amanha]).order("data").order("hora"),
  ]);
  if (novas?.length)
    return (
      <Link href={novas.length > 1 ? "/perfil/escalas" : (novas[0].link ?? "/perfil/escalas")} className="flex min-h-14 items-center justify-center gap-3 bg-amarelo px-4 py-2 text-zinc-900 [--icone-corte:var(--amarelo)]">
        <Icone nome="sino" className="h-6 w-6 shrink-0" />
        <span className="leading-snug">
          <strong>{novas.length > 1 ? `Você foi escalado(a) em ${novas.length} dias` : "Você foi escalado(a)"}</strong>
          {novas.length === 1 && `: ${novas[0].texto}`}. <span className="font-bold underline underline-offset-4">Ver e responder</span>
        </span>
      </Link>
    );
  // Quem avisou que não pode não é mais lembrado
  const data = escalas?.filter((e) => e.escala_respostas[0]?.vai !== false);
  if (!data?.length) return null;
  const e = data[0];
  const funcoes = [...new Set(e.escala_itens.map((i) => i.funcao).filter(Boolean))].join(", ");
  return (
    <Link href={`/perfil/escalas/${e.id}`} className="flex min-h-12 items-center justify-center gap-3 bg-texto px-4 py-2 text-fundo [--icone-corte:var(--texto)]">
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

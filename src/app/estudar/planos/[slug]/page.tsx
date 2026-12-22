import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { marcarDia, seguirPlano } from "@/lib/acoes/estudo";
import { AvisoDemo, Botao, Container, TopoPagina, Vazio, botaoForm } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/estudar/planos/[slug]">) {
  const { slug } = await params;
  const { data } = await (await criarClienteServidor()).from("planos_leitura").select("titulo, descricao").eq("slug", slug).maybeSingle();
  return { title: data?.titulo ?? "Plano de leitura", description: data?.descricao ?? undefined };
}

export default async function Plano({ params }: PageProps<"/estudar/planos/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data: p } = await supabase.from("planos_leitura").select("*").eq("slug", slug).maybeSingle();
  if (!p) notFound();
  const usuario = await usuarioAtual();
  const [{ data: dias }, inscrito, feitos] = await Promise.all([
    supabase.from("plano_dias").select("*").eq("plano_id", p.id).order("dia"),
    usuario ? supabase.from("plano_inscricoes").select("plano_id").eq("plano_id", p.id).eq("user_id", usuario.id).maybeSingle().then((r) => !!r.data) : false,
    usuario ? supabase.from("plano_progresso").select("dia").eq("plano_id", p.id).eq("user_id", usuario.id).then((r) => new Set((r.data ?? []).map((d) => d.dia))) : new Set<number>(),
  ]);

  return (
    <>
      <AvisoDemo mostrar={p.demo} />
      <TopoPagina cor="amarelo" icone="marcador" titulo={p.titulo} resumo={p.descricao} voltar={{ href: "/estudar/planos", rotulo: "Planos" }}>
        <div className="mt-5">
          {!usuario ? (
            <Botao href={`/entrar?voltar=/estudar/planos/${p.slug}`}>Entrar para seguir o plano</Botao>
          ) : !inscrito ? (
            <form action={seguirPlano}>
              <input type="hidden" name="plano_id" value={p.id} />
              <input type="hidden" name="slug" value={p.slug} />
              <button className={botaoForm}>Começar este plano</button>
            </form>
          ) : (
            <p className="font-semibold">
              {feitos.size} de {p.dias} dias concluídos
            </p>
          )}
        </div>
      </TopoPagina>
      <Container className="py-10">
        {!dias?.length ? (
          <Vazio>As leituras deste plano estão sendo preparadas.</Vazio>
        ) : (
          <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {dias.map((d) => {
              const feito = feitos.has(d.dia);
              return (
                <li key={d.dia} className="border-b border-linha py-3">
                  <p className="text-sm font-bold text-apagado">Dia {d.dia}</p>
                  <p className="font-semibold">{d.leituras.join(", ")}</p>
                  {d.reflexao && <p className="mt-1 text-sm text-apagado">{d.reflexao}</p>}
                  {inscrito && (
                    <form action={marcarDia} className="mt-2">
                      <input type="hidden" name="plano_id" value={p.id} />
                      <input type="hidden" name="slug" value={p.slug} />
                      <input type="hidden" name="dia" value={d.dia} />
                      <button className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${feito ? "bg-texto text-fundo" : "bg-suave hover:bg-linha"}`}>{feito ? "✓ Lido (desmarcar)" : "Marcar como lido"}</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </>
  );
}

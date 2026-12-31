import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { ReceberNoCelular } from "@/components/avisos-escala";
import { Container, Selo, TopoPagina, Vazio } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { hojeChave } from "@/lib/calendario";
import { quandoEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Minhas escalas", robots: { index: false } };

/** Os dias em que a pessoa serve. */
export default async function MinhasEscalas() {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/perfil/escalas");
  const db = await criarClienteServidor();
  const { data } = await db.from("escalas").select("id, titulo, data, hora, grupos(nome), escala_itens!inner(funcao), escala_respostas(vai)").eq("escala_itens.user_id", u.id).eq("escala_respostas.user_id", u.id).gte("data", hojeChave()).order("data").order("hora").limit(40);
  return (
    <>
      <TopoPagina estreito titulo="Minhas escalas" resumo="Os dias em que você vai servir." voltar={{ href: "/perfil", rotulo: "Meu perfil" }} />
      <Container className="max-w-3xl py-8">
        {!data?.length ? (
          <Vazio>Você não está em nenhuma escala por enquanto. Quando o líder do seu grupo colocar você, aparece aqui.</Vazio>
        ) : (
          <ul className="divide-y divide-linha">
            {data.map((e) => {
              const vai = e.escala_respostas[0]?.vai;
              return (
              <li key={e.id} className="py-6 first:pt-0">
                <h2 className="font-titulo text-3xl leading-none tracking-wide">{quandoEscala(e.data, e.hora)}</h2>
                <p className="mt-2 text-lg font-bold">{[...new Set(e.escala_itens.map((i) => i.funcao).filter(Boolean))].join(", ") || "Na equipe"}</p>
                <p className="text-apagado">{[e.grupos?.nome, e.titulo].filter(Boolean).join(" · ")}</p>
                {vai !== undefined && <p className="mt-2"><Selo cor={vai ? "verde" : "vermelho"}>{vai ? "Você confirmou" : "Você avisou que não pode"}</Selo></p>}
                <Link href={`/perfil/escalas/${e.id}`} className="mr-2 mt-3 inline-flex min-h-12 items-center rounded-full bg-amarelo px-5 font-bold text-zinc-900">
                  {vai === undefined ? "Ver e responder" : "Ver detalhes"}
                </Link>
                <a href={`/perfil/escalas/agenda?id=${e.id}`} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-texto px-5 font-bold text-fundo">
                  <Icone nome="calendario" className="h-5 w-5" /> Colocar na agenda do celular
                </a>
              </li>
              );
            })}
          </ul>
        )}
        <ReceberNoCelular />
        <p className="mt-6">
          Falta dizer de qual grupo você é? <Link href="/perfil/grupos" className="font-bold underline underline-offset-4">Meus grupos</Link>
        </p>
        <p className="mt-3">
          Quer que toda escala nova entre sozinha na sua agenda? <Link href="/lembretes" className="font-bold underline underline-offset-4">Ligar lembretes</Link>
        </p>
      </Container>
    </>
  );
}

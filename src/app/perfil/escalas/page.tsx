import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { ReceberNoCelular } from "@/components/avisos-escala";
import { marcarAusencia, tirarAusencia } from "@/lib/acoes/ausencias";
import { Aviso } from "@/components/aviso";
import { Container, Selo, TopoPagina, Vazio, botaoForm, campo } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { hojeChave } from "@/lib/calendario";
import { quandoEscala } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Minhas escalas", robots: { index: false } };

/** Os dias em que a pessoa serve. */
export default async function MinhasEscalas({ searchParams }: PageProps<"/perfil/escalas">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/perfil/escalas");
  const db = await criarClienteServidor();
  const [{ data }, { data: ausencias }] = await Promise.all([
    db.from("escalas").select("id, titulo, data, hora, grupos(nome), escala_itens!inner(funcao), escala_respostas(vai)").eq("escala_itens.user_id", u.id).eq("escala_respostas.user_id", u.id).gte("data", hojeChave()).order("data").order("hora").limit(40),
    db.from("escala_ausencias").select("id, de, ate").gte("ate", hojeChave()).order("de"),
  ]);
  // O banco só entrega a escala para quem é do grupo; o filtro tira da frente do super admin os grupos em que ele não serve
  const { data: doGrupo } = u.grupos.length ? await db.from("escalas").select("id, titulo, data, hora, grupos(nome)").in("grupo_id", u.grupos).gte("data", hojeChave()).order("data").order("hora").limit(40) : { data: [] };
  const outras = (doGrupo ?? []).filter((e) => !data?.some((m) => m.id === e.id));
  const dia = (d: string) => d.split("-").reverse().join("/");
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
              const marcou = vai !== false && ausencias?.some((a) => a.de <= e.data && e.data <= a.ate);
              return (
              <li key={e.id} className="py-6 first:pt-0">
                <h2 className="font-titulo text-3xl leading-none tracking-wide">{quandoEscala(e.data, e.hora)}</h2>
                <p className="mt-2 text-lg font-bold">{[...new Set(e.escala_itens.map((i) => i.funcao).filter(Boolean))].join(", ") || "Na equipe"}</p>
                <p className="text-apagado">{[e.grupos?.nome, e.titulo].filter(Boolean).join(" · ")}</p>
                {vai !== undefined && <p className="mt-2"><Selo cor={vai ? "verde" : "vermelho"}>{vai ? "Você confirmou" : "Você avisou que não pode"}</Selo></p>}
                {marcou && <p className="mt-2 font-semibold">Você marcou que não pode nesse dia. Toque em ver e responda “Não posso” para o líder saber.</p>}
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
        {!!outras.length && (
          <section aria-labelledby="do-grupo" className="mt-8">
            <h2 id="do-grupo" className="font-titulo text-3xl leading-none tracking-wide">Outras escalas do meu grupo</h2>
            <p className="mt-1 text-apagado">Só quem é do grupo vê.</p>
            <ul className="mt-3 divide-y divide-linha">
              {outras.map((e) => (
                <li key={e.id}>
                  <Link href={`/perfil/escalas/${e.id}`} className="flex min-h-16 items-center justify-between gap-3 py-3">
                    <span className="min-w-0">
                      <span className="block font-bold">{quandoEscala(e.data, e.hora)}</span>
                      <span className="block break-words text-sm">{[e.grupos?.nome, e.titulo].filter(Boolean).join(" · ")}</span>
                    </span>
                    <Icone nome="seta" className="h-5 w-5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="nao-posso" aria-labelledby="nao-posso-titulo" className="mt-8 scroll-mt-24 rounded-[2.25rem] rounded-br-lg bg-areia p-5 text-texto sm:p-8">
          <h2 id="nao-posso-titulo" className="font-titulo text-3xl leading-none tracking-wide">Dias em que não posso</h2>
          <p className="mt-2">Viagem, trabalho, descanso: marque aqui e o líder vê antes de montar a escala. Ele vê só as datas.</p>
          {sp.ausencia === "erro" && <div className="mt-3"><Aviso tipo="erro">Confira as datas: o último dia não pode vir antes do primeiro.</Aviso></div>}
          {sp.ausencia === "ok" && <div className="mt-3"><Aviso tipo="ok">Pronto. O líder vai ver.</Aviso></div>}
          {!!ausencias?.length && (
            <ul className="mt-3 divide-y divide-texto/20">
              {ausencias.map((a) => {
                const quando = a.de === a.ate ? dia(a.de) : `${dia(a.de)} a ${dia(a.ate)}`;
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-1">
                    <span className="font-bold">{quando}</span>
                    <form action={tirarAusencia}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className="min-h-11 font-semibold underline underline-offset-4">Tirar<span className="sr-only"> {quando}</span></button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
          <form action={marcarAusencia} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="text-sm font-semibold">
              Primeiro dia
              <input type="date" name="de" required min={hojeChave()} className={`${campo} mt-1`} />
            </label>
            <label className="text-sm font-semibold">
              Último dia (se for mais de um)
              <input type="date" name="ate" min={hojeChave()} className={`${campo} mt-1`} />
            </label>
            <button className={botaoForm}>Marcar</button>
          </form>
        </section>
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

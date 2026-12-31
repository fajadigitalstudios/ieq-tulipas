import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { EscalaVista, ReceberNoCelular } from "@/components/avisos-escala";
import { Icone } from "@/components/icone";
import { ResponderEscala } from "@/components/responder-escala";
import { Container, TopoPagina } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { hojeChave } from "@/lib/calendario";
import { juntarFuncoes, quandoEscala, type Material } from "@/lib/escalas";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Escala", robots: { index: false } };

/** Tudo o que a pessoa escalada precisa: função, equipe, músicas, links, arquivos e orientações. O banco só mostra para o grupo e para quem está na escala. */
export default async function DetalheEscala({ params }: PageProps<"/perfil/escalas/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?voltar=/perfil/escalas/${id}`);
  const db = await criarClienteServidor();
  const { data: e } = await db.from("escalas").select("id, titulo, data, hora, observacao, materiais, grupos(nome), escala_itens(funcao, nome, user_id, ordem), escala_respostas(vai)").eq("id", id).eq("escala_respostas.user_id", u.id).order("ordem", { referencedTable: "escala_itens" }).maybeSingle();
  if (!e) notFound();
  const materiais = e.materiais as Material[];
  const caminhos = materiais.flatMap((m) => (m.arquivo ? [m.arquivo] : []));
  const { data: assinados } = caminhos.length ? await db.storage.from("grupos").createSignedUrls(caminhos, 4 * 3600) : { data: [] };
  const endereco = (m: Material) => m.url || assinados?.find((a) => a.path === m.arquivo)?.signedUrl;
  const minhas = [...new Set(e.escala_itens.filter((i) => i.user_id === u.id).map((i) => i.funcao || "Na equipe"))];
  const partes = [
    { titulo: "Músicas", itens: materiais.filter((m) => m.tipo === "musica") },
    { titulo: "Para ver antes", itens: materiais.filter((m) => m.tipo !== "musica") },
  ].filter((p) => p.itens.length);
  const quando = quandoEscala(e.data, e.hora);
  const vai = e.escala_respostas[0]?.vai ?? null;

  return (
    <>
      <EscalaVista id={e.id} />
      <TopoPagina estreito titulo={quando.charAt(0).toUpperCase() + quando.slice(1)} resumo={[e.grupos?.nome, e.titulo].filter(Boolean).join(" · ")} voltar={{ href: "/perfil/escalas", rotulo: "Minhas escalas" }} />
      <Container className="max-w-3xl space-y-6 py-6">
        {!!minhas.length && (
          <div className="rounded-3xl rounded-br-lg bg-areia p-5">
            <p>Você está em</p>
            <p className="font-titulo text-4xl leading-none tracking-wide">{minhas.join(", ")}</p>
          </div>
        )}
        {!!minhas.length && e.data >= hojeChave() && <ResponderEscala id={e.id} vai={vai} />}
        {!!minhas.length && vai !== false && (
          <a href={`/perfil/escalas/agenda?id=${e.id}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-texto px-5 font-bold text-fundo">
            <Icone nome="calendario" className="h-5 w-5" /> Colocar na agenda
          </a>
        )}
        {e.observacao && (
          <section>
            <h2 className="font-titulo text-3xl tracking-wide">Orientações</h2>
            <p className="mt-1 whitespace-pre-line break-words">{e.observacao}</p>
          </section>
        )}
        {partes.map((p) => (
          <section key={p.titulo}>
            <h2 className="font-titulo text-3xl tracking-wide">{p.titulo}</h2>
            <ol className="mt-2 space-y-2">
              {p.itens.map((m, i) => {
                const href = endereco(m);
                const dentro = (
                  <>
                    <Icone nome={m.tipo === "musica" ? "musica" : m.tipo === "link" ? "link" : "documento"} className="h-6 w-6 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-bold">{m.titulo}</span>
                      {m.detalhe && <span className="block break-words">{m.detalhe}</span>}
                    </span>
                  </>
                );
                const classe = "flex min-h-16 items-center gap-3 rounded-3xl rounded-br-lg bg-suave px-5 py-3";
                return (
                  <li key={i}>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={`${classe} hover:bg-linha`}>
                        {dentro}
                        <span className="shrink-0 font-bold underline underline-offset-4">{m.tipo === "musica" ? "Ouvir" : "Abrir"}</span>
                      </a>
                    ) : (
                      <div className={classe}>{dentro}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        <section>
          <h2 className="font-titulo text-3xl tracking-wide">Equipe</h2>
          <dl className="mt-1 divide-y divide-linha">
            {juntarFuncoes(e.escala_itens).map(([funcao, nomes]) => (
              <div key={funcao} className="grid grid-cols-[2fr_3fr] gap-3 py-3">
                <dt>{funcao || "Na equipe"}</dt>
                <dd className="font-bold">{nomes.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
        <ReceberNoCelular />
      </Container>
    </>
  );
}

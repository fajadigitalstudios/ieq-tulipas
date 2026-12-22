import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, TopoPagina } from "@/components/ui";
import { Icone } from "@/components/icone";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Devocionais e esboços" };

export default async function MeusDocumentos() {
  const supabase = await criarClienteServidor();
  const { data: docs } = await supabase.from("documentos").select("id, titulo, tipo, modelo, atualizado_em").order("atualizado_em", { ascending: false });
  return (
    <>
      <TopoPagina titulo="Devocionais e esboços" resumo="Só você vê o que escreve aqui." voltar={{ href: "/estudar", rotulo: "Estudar" }} cor="amarelo" icone="documento">
        <div className="mt-5 grid grid-cols-2 gap-3 sm:flex">
          <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="flex flex-col rounded-3xl rounded-br-lg bg-zinc-900 p-4 text-white transition [--icone-corte:var(--color-zinc-900)] active:scale-[0.97] sm:min-w-60">
            <Icone nome="livro" className="h-9 w-9 text-amarelo" />
            <span className="mt-2 font-bold">Novo devocional</span>
            <span className="text-sm">Tema, versículos e anotações</span>
          </Link>
          <Link href="/estudar/meus-documentos/novo?tipo=esboco&modelo=conversa" className="flex flex-col rounded-3xl rounded-br-lg bg-white p-4 text-zinc-900 transition [--icone-corte:#fff] active:scale-[0.97] sm:min-w-60">
            <Icone nome="documento" className="h-9 w-9" />
            <span className="mt-2 font-bold">Novo esboço</span>
            <span className="text-sm">Para pregar ou evangelizar</span>
          </Link>
        </div>
      </TopoPagina>
      <Container className="py-6 sm:py-10">
        {!docs?.length ? (
          <div className="rounded-[2.25rem] rounded-br-lg bg-suave p-8 text-center">
            <Icone nome="lapis" className="mx-auto h-12 w-12 text-apagado" />
            <p className="mt-3 font-semibold">Você ainda não escreveu nada.</p>
            <p className="mt-1 text-apagado">Que tal começar pelo devocional de hoje?</p>
          </div>
        ) : (
          <>
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">
              Meus textos <span className="text-apagado">({docs.length})</span>
            </h2>
            <ul className="grid gap-2 md:grid-cols-2 md:gap-3">
              {docs.map((d) => {
                const esboco = d.tipo === "esboco";
                return (
                  <li key={d.id}>
                    <Link href={`/estudar/meus-documentos/${d.id}`} className="flex items-center gap-3 rounded-3xl rounded-br-lg bg-suave p-3 transition hover:bg-linha active:scale-[0.98] sm:p-4">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${esboco ? "bg-azul-claro text-azul" : "bg-amarelo-claro text-amarelo-escuro"}`} aria-hidden>
                        <Icone nome={esboco ? "documento" : "livro"} className="h-6 w-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{d.titulo || "Sem título"}</span>
                        <span className="block text-sm text-apagado">
                          {esboco ? "Esboço" : "Devocional"} · editado {dataCurta(d.atualizado_em)}
                        </span>
                      </span>
                      <span className="text-apagado" aria-hidden>
                        ›
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Container>
    </>
  );
}

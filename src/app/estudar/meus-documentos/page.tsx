import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Devocionais e esboços" };

export default async function MeusDocumentos() {
  const supabase = await criarClienteServidor();
  const { data: docs } = await supabase.from("documentos").select("id, titulo, tipo, modelo, atualizado_em").order("atualizado_em", { ascending: false });
  return (
    <>
      <header className="bg-amarelo">
        <Container className="py-8 sm:py-12">
          <Link href="/estudar" className="text-sm font-medium text-texto/70 hover:text-texto">
            ← Estudar
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Devocionais e esboços</h1>
          <p className="mt-2 flex items-center gap-1.5 text-texto/75"><Icone nome="cadeado" className="h-4 w-4" /> Só você vê o que escreve aqui.</p>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="flex flex-col rounded-2xl bg-texto p-4 text-fundo transition hover:-translate-y-0.5 sm:min-w-60">
              <Icone nome="livro" className="h-8 w-8 text-amarelo" />
              <span className="mt-1 font-semibold">Novo devocional</span>
              <span className="text-xs text-zinc-400">Tema, versículos e anotações</span>
            </Link>
            <Link href="/estudar/meus-documentos/novo?tipo=esboco&modelo=conversa" className="flex flex-col rounded-2xl bg-fundo p-4 transition hover:-translate-y-0.5 sm:min-w-60">
              <Icone nome="documento" className="h-8 w-8 text-azul" />
              <span className="mt-1 font-semibold">Novo esboço</span>
              <span className="text-xs text-apagado">Para pregar ou evangelizar</span>
            </Link>
          </div>
        </Container>
      </header>
      <Container className="py-6 sm:py-10">
        {!docs?.length ? (
          <div className="rounded-3xl border-2 border-dashed border-linha p-8 text-center">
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
                    <Link href={`/estudar/meus-documentos/${d.id}`} className="flex items-center gap-3 rounded-2xl border border-linha p-3 transition hover:border-texto sm:p-4">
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

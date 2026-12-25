import type { Metadata } from "next";
import Link from "@/components/link";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, TopoPagina } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Materiais cristãos grátis para baixar", description: "Materiais para baixar: projeto de vida, guias e estudos da IEQ Tulipas." };

const iconeDe = (url: string | null): NomeIcone => (url?.match(/youtu/) ? "play" : url?.match(/\.(jpe?g|png|webp)(\?|$)/i) ? "imagem" : "documento");

/** Feitos pelo próprio site: abrem para preencher e salvar em PDF. */
const PRONTOS: { href: string; icone: NomeIcone; titulo: string; texto: string }[] = [
  { href: "/downloads/projeto-de-vida", icone: "bussola", titulo: "Projeto de vida", texto: "Preencha seus sonhos e metas com Deus em 8 áreas da vida e salve em PDF." },
  { href: "/estudar/planos", icone: "marcador", titulo: "Planos de leitura da Bíblia", texto: "Escolha um plano e acompanhe no celular." },
  { href: "/kids/professor", icone: "lapis", titulo: "Kids: aulas e desenhos para imprimir", texto: "Aulas prontas, desenhos para pintar e atividades para as crianças." },
];

export default async function Downloads() {
  const u = await usuarioAtual();
  const db = await criarClienteServidor();
  const { data } = await db.from("materiais_apoio").select("id, titulo, descricao, url, publico").overlaps("publico", ["todos", "membros"]).order("ordem").order("criado_em", { ascending: false });
  const itens = data ?? [];

  return (
    <>
      <TopoPagina titulo="Downloads" resumo="Materiais da igreja para baixar e guardar: projeto de vida, guias, estudos e modelos." icone="baixar" />
      <Container className="max-w-4xl py-10">
        <h2 className="font-titulo text-3xl tracking-wide">Para preencher</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRONTOS.map((p) => (
            <Link key={p.href} href={p.href} className="flex items-center gap-4 rounded-[1.75rem] rounded-br-lg bg-suave p-4 transition hover:bg-linha active:scale-[0.98]">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]">
                <Icone nome={p.icone} className="h-6 w-6" />
              </span>
              <span>
                <strong className="block text-lg leading-snug">{p.titulo}</strong>
                <span className="text-sm text-apagado">{p.texto}</span>
              </span>
            </Link>
          ))}
        </div>

        <h2 className="mt-10 font-titulo text-3xl tracking-wide">Arquivos da igreja</h2>
        {!itens.length ? (
          <p className="mt-3 rounded-2xl bg-suave p-4 text-apagado">A secretaria vai colocar aqui os arquivos (guias, estudos, fichas). Volte em breve.</p>
        ) : (
          <ul className="mt-4 divide-y divide-linha border-y border-linha">
            {itens.map((i) => (
              <li key={i.id}>
                <a href={i.url ?? "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-suave">
                    <Icone nome={iconeDe(i.url)} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{i.titulo}</span>
                    {i.descricao && <span className="line-clamp-2 block text-sm text-apagado">{i.descricao}</span>}
                  </span>
                  <Icone nome="baixar" className="h-5 w-5 shrink-0 text-apagado" />
                </a>
              </li>
            ))}
          </ul>
        )}
        {!u && (
          <p className="mt-6 text-sm text-apagado">
            Alguns materiais são só para membros. <Link href="/entrar?voltar=/downloads" className="font-semibold underline underline-offset-2">Entre na sua conta</Link> para ver todos.
          </p>
        )}
      </Container>
    </>
  );
}

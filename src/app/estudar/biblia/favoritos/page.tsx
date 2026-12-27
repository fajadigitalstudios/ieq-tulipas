import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, TopoPagina, Vazio } from "@/components/ui";
import { lerCapitulo, LIVROS } from "@/lib/biblia";
import { removerFavorito } from "@/lib/acoes/biblia";
import { CORES_BIBLIA } from "@/lib/biblia-cores";

export const metadata: Metadata = { title: "Meus favoritos · Bíblia", robots: { index: false } };

export default async function FavoritosBiblia() {
  const supabase = await criarClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/entrar?voltar=/estudar/biblia/favoritos");

  const { data } = await supabase.from("biblia_favoritos").select("referencia, versao, nota, cor, criado_em").order("criado_em", { ascending: false });

  // Junta repetidos da mesma referência e ordena na ordem da Bíblia.
  const porRef = new Map<string, { versao: string | null; nota: string | null; cor: string | null }>();
  for (const f of data ?? []) {
    const atual = porRef.get(f.referencia);
    porRef.set(f.referencia, { versao: atual?.versao ?? f.versao, nota: atual?.nota ?? f.nota, cor: atual?.cor ?? f.cor });
  }
  const itens = await Promise.all(
    [...porRef.entries()].map(async ([referencia, info]) => {
      const [usfm, c, v] = referencia.split(".");
      const livro = LIVROS.find((l) => l.usfm === usfm);
      if (!livro) return null;
      const capitulo = Number(c);
      const versiculo = Number(v);
      const texto = (await lerCapitulo(livro, capitulo))?.find(([n]) => n === versiculo)?.[1] ?? null;
      return { referencia, livro, capitulo, versiculo, texto, ...info };
    }),
  );
  const lista = itens
    .filter((i): i is NonNullable<typeof i> => Boolean(i))
    .sort((a, b) => LIVROS.indexOf(a.livro) - LIVROS.indexOf(b.livro) || a.capitulo - b.capitulo || a.versiculo - b.versiculo);

  return (
    <>
      <TopoPagina cor="amarelo" icone="marcador" titulo="Meus favoritos" resumo="Versículos que você marcou e suas anotações. Só você vê esta página." voltar={{ href: "/estudar/biblia", rotulo: "Bíblia" }} />
      <Container className="max-w-3xl py-10">
        {!lista.length ? (
          <Vazio>Você ainda não marcou nenhum versículo. Abra um capítulo e toque num versículo para favoritar ou anotar.</Vazio>
        ) : (
          <ul className="space-y-4">
            {lista.map((i) => {
              const q = i.versao && i.versao !== "NVI" ? `?v=${i.versao}` : "";
              return (
                <li key={i.referencia} className="rounded-2xl border border-linha border-l-8 p-5" style={{ borderLeftColor: CORES_BIBLIA.find((c) => c.id === i.cor)?.fundo ?? "#fef3c7" }}>
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/estudar/biblia/${i.livro.slug}/${i.capitulo}${q}#v${i.versiculo}`} className="font-titulo text-2xl tracking-wide hover:underline">
                      {i.livro.nome} {i.capitulo}:{i.versiculo}
                    </Link>
                    <form action={removerFavorito}>
                      <input type="hidden" name="referencia" value={i.referencia} />
                      <button className="rounded-full px-3 py-1 text-sm font-semibold text-apagado hover:bg-suave hover:text-texto">Remover</button>
                    </form>
                  </div>
                  {i.texto && (
                    <p className="mt-2 text-apagado">
                      <Link href={`/estudar/meus-documentos/novo?${new URLSearchParams({ tipo: "devocional", ref: `${i.livro.nome} ${i.capitulo}:${i.versiculo}`, texto: i.texto })}`} className="float-right ml-3 rounded-full bg-amarelo px-3 py-1 text-xs font-semibold text-zinc-900">✚ Devocional</Link>
                      “{i.texto}” <span className="text-xs">(Bíblia Livre)</span>
                    </p>
                  )}
                  {i.nota && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-suave p-3">✎ {i.nota}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </>
  );
}

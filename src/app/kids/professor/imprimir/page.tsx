import type { Metadata } from "next";
import Link from "@/components/link";
import { AULAS_KIDS, aulaDe } from "@/config/aulas-kids";
import { BotaoImprimir } from "@/components/kids/professor/botao-imprimir";
import { FolhaAtividade, FolhaAula, FolhaDesenho } from "@/components/kids/professor/folhas";

export const metadata: Metadata = { title: "Imprimir · Professor do Kids", robots: { index: false } };

/** ?aula=noe&folha=aula|desenho|atividade|tudo  ou  ?d=arca&d=leao (vários desenhos) */
export default async function Imprimir({ searchParams }: PageProps<"/kids/professor/imprimir">) {
  const sp = await searchParams;
  const aula = aulaDe(String(sp.aula ?? ""));
  const folha = String(sp.folha ?? "tudo");
  const desenhos = [sp.d ?? []].flat();
  const quer = (f: string) => folha === f || folha === "tudo";
  const vazio = !aula && !desenhos.length;

  return (
    <div className="min-h-dvh bg-zinc-200 text-zinc-900 print:bg-white">
      <div className="so-tela sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-zinc-900 p-4 text-white">
        <Link href={aula ? `/kids/professor/${aula.slug}` : "/kids/professor"} className="font-semibold">
          ← Voltar
        </Link>
        {!vazio && <BotaoImprimir />}
      </div>
      {vazio ? (
        <p className="so-tela p-8 text-center text-lg">Escolha pelo menos um desenho para imprimir.</p>
      ) : (
        <>
          <p className="so-tela px-5 py-3 text-center text-sm">Na janela de imprimir dá para escolher quantas cópias ou salvar em PDF.</p>
          <div className="space-y-6 pb-10 print:space-y-0 print:pb-0">
            {aula && quer("aula") && <FolhaAula aula={aula} />}
            {aula && quer("desenho") && <FolhaDesenho slug={aula.desenho} aula={aula} />}
            {aula && quer("atividade") && <FolhaAtividade aula={aula} />}
            {desenhos.map((d) => (
              <FolhaDesenho key={d} slug={d} aula={AULAS_KIDS.find((a) => a.desenho === d)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

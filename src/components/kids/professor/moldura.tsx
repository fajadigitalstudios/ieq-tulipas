import Image from "next/image";
import Link from "@/components/link";
import { igreja } from "@/config/igreja";

/** Cabeçalho das páginas do professor (a Área Kids não usa o menu do site). */
export function MolduraProfessor({ voltar, nomeVoltar, titulo, texto, children }: { voltar: string; nomeVoltar: string; titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh pb-16">
      <header className="bg-linear-to-br from-azul to-roxo text-white">
        <div className="mx-auto max-w-5xl px-5 py-6">
          <div className="flex items-center justify-between gap-4">
            <Link href={voltar} className="flex min-h-11 items-center rounded-full bg-white/20 px-4 text-sm font-semibold">
              ← {nomeVoltar}
            </Link>
            <Image src={igreja.marca.tulipaBranco} alt="" width={25} height={40} className="h-9 w-auto" />
          </div>
          <h1 className="mt-5 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">{titulo}</h1>
          <p className="mt-2 max-w-2xl text-lg opacity-90">{texto}</p>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5">{children}</div>
    </div>
  );
}

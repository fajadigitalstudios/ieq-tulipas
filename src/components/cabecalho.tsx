import Image from "next/image";
import Link from "next/link";
import { igreja, navTopo } from "@/config/igreja";
import { usuarioAtual } from "@/lib/auth";

export async function Cabecalho() {
  const usuario = await usuarioAtual();
  return (
    <header className="sticky top-0 z-40 border-b border-linha bg-fundo/95 backdrop-blur">
      <div className="faixa-quadrantes h-1" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2" aria-label={`${igreja.sigla}, página inicial`}>
          <Image src={igreja.marca.simbolo} alt="" width={57} height={40} className="h-9 w-auto" priority />
          <span className="font-titulo text-2xl leading-none tracking-wide">{igreja.sigla}</span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
          {navTopo.map((i) => (
            <Link key={i.href} href={i.href} className="text-sm font-semibold hover:underline underline-offset-4">
              {i.rotulo}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {usuario?.eEquipe && (
            <Link href="/painel" className="hidden rounded-full border border-linha px-4 py-2 text-sm font-semibold sm:inline-block">
              Painel
            </Link>
          )}
          {usuario ? (
            <Link href="/perfil" className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">
              {usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "Perfil"}
            </Link>
          ) : (
            <Link href="/entrar" className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

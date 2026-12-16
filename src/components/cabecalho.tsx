import Image from "next/image";
import Link from "next/link";
import { igreja, navTopo } from "@/config/igreja";
import { usuarioAtual } from "@/lib/auth";
import { SeletorIdioma } from "@/components/tradutor";
import { MenuCelular } from "@/components/menu-celular";

export async function Cabecalho() {
  const usuario = await usuarioAtual();
  return (
    <header className="sticky top-0 z-40 border-b border-linha bg-fundo/95 backdrop-blur">
      <div className="faixa-quadrantes h-1" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${igreja.sigla}, página inicial`}>
          <Image src={igreja.marca.oficial} alt="" width={1000} height={383} className="h-8 w-auto sm:h-9" priority />
          <span className="notranslate whitespace-nowrap font-titulo text-2xl leading-none tracking-wide" translate="no">{igreja.sigla}</span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-5 md:flex lg:gap-6">
          {navTopo.map((i) => (
            <Link key={i.href} href={i.href} className="text-sm font-semibold hover:underline underline-offset-4">
              {i.rotulo}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <SeletorIdioma compacto />
          {usuario?.eEquipe && (
            <Link href="/painel" className="hidden rounded-full border border-linha px-4 py-2 text-sm font-semibold sm:inline-block">
              Painel
            </Link>
          )}
          {usuario ? (
            <Link href="/perfil" className="hidden rounded-full bg-texto px-4 py-2 sm:inline-block text-sm font-semibold text-fundo">
              {usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "Perfil"}
            </Link>
          ) : (
            <Link href="/entrar" className="flex h-10 items-center rounded-full bg-texto px-4 text-sm font-semibold text-fundo">
              Entrar
            </Link>
          )}
          <MenuCelular eEquipe={usuario?.eEquipe} nome={usuario ? usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "você" : null} />
        </div>
      </div>
    </header>
  );
}

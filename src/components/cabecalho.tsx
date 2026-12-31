import Image from "next/image";
import Link from "@/components/link";
import { igreja, navTopo } from "@/config/igreja";
import { usuarioAtual } from "@/lib/auth";
import { SeletorIdioma } from "@/components/tradutor";
import { AvisoEscala } from "@/components/aviso-escala";
import { LigarAoCelular } from "@/components/avisos-escala";
import { MenuCelular } from "@/components/menu-celular";
import { MenuConta } from "@/components/menu-conta";
import { BotaoLeitura, BotaoTema } from "@/components/tema";
import { Icone } from "@/components/icone";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function Cabecalho() {
  const usuario = await usuarioAtual();
  let avisos = 0;
  if (usuario) {
    const db = await criarClienteServidor();
    const { count } = await db.from("avisos").select("id", { count: "exact", head: true }).is("lido_em", null);
    avisos = count ?? 0;
  }
  return (
    <>
    <header className="letra-fixa sticky top-0 z-40 border-b border-linha bg-fundo/95 backdrop-blur">
      <div className="faixa-quadrantes h-1" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 min-[400px]:gap-3 min-[400px]:px-4 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${igreja.sigla}, página inicial`}>
          <Image src={igreja.marca.oficial} alt="" width={1000} height={383} sizes="100px" className="logo-topo h-7 w-auto min-[400px]:h-8 sm:h-9" priority />
          <span className={`sigla-topo notranslate hidden whitespace-nowrap font-titulo text-xl leading-none min-[400px]:text-2xl tracking-wide ${avisos ? "min-[440px]:inline" : "min-[360px]:inline"}`} translate="no">{igreja.sigla}</span>
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          {/* Em lista: solto, o tradutor junta os links numa frase só */}
          <ul className="flex items-center gap-4 xl:gap-6">
            {navTopo.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="whitespace-nowrap text-sm font-semibold hover:underline underline-offset-4">
                  {i.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 min-[400px]:gap-2">
          <BotaoTema className="hidden h-10 w-10 place-items-center rounded-full border border-linha sm:grid" />
          <BotaoLeitura className="hidden sm:block" />
          <SeletorIdioma compacto />
          {usuario?.eEquipe && (
            <Link href="/painel" className="hidden rounded-full border border-linha px-4 py-2 text-sm font-semibold sm:inline-block">
              Painel
            </Link>
          )}
          {usuario && avisos > 0 && (
            <Link href="/avisos" aria-label={`${avisos} aviso(s) novo(s)`} className="relative grid h-10 w-10 place-items-center rounded-full border border-linha">
              <Icone nome="sino" className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-vermelho px-1 text-[11px] font-bold text-white">{avisos > 9 ? "9+" : avisos}</span>
            </Link>
          )}
          {usuario ? (
            <MenuConta nome={usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "Você"} eEquipe={usuario.eEquipe} />
          ) : (
            <Link href="/entrar" className="flex h-10 items-center whitespace-nowrap rounded-full bg-texto px-3 text-sm min-[400px]:px-4 font-semibold text-fundo">
              Entrar
            </Link>
          )}
          <MenuCelular eEquipe={usuario?.eEquipe} nome={usuario ? usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "você" : null} />
        </div>
      </div>
    </header>
    {usuario && <AvisoEscala userId={usuario.id} />}
    {usuario && <LigarAoCelular conta={usuario.id} />}
    </>
  );
}

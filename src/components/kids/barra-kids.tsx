"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { igreja } from "@/config/igreja";
import { Icone, type NomeIcone } from "@/components/icone";
import { usePlayer } from "@/components/player";
import { SaidaKids } from "@/components/saida-kids";
import { corDa, useCriancas } from "@/lib/criancas-kids";
import { IconeKids, type NomeKids } from "./icone-kids";

const LUGARES: [string, NomeIcone, string, string][] = [
  ["/kids/desenhos", "tela", "Desenhos", "bg-[#e5d8ff]"],
  ["/kids/musicas", "musica", "Músicas", "bg-[#ffd9d9]"],
  ["/kids/jogos", "controle", "Jogos", "bg-[#ffebad]"],
  ["/kids/jogos/pintar", "lapis", "Pintar", "bg-[#cdf0d8]"],
  ["/kids/jogos/vestir", "camiseta", "Vestir", "bg-[#d6e6ff]"],
];

const ENFEITES: [NomeKids, string][] = [
  ["donut", "left-5 top-[18%]"],
  ["balao", "left-8 top-[46%]"],
  ["dinossauro", "left-5 top-[74%]"],
  ["sorvete", "right-5 top-[20%]"],
  ["foguete", "right-8 top-[48%]"],
  ["melancia", "right-5 top-[76%]"],
];

/** Barra sempre à vista: de qualquer tela do Kids, um toque leva a qualquer outra. */
export function BarraKids() {
  const caminho = usePathname();
  const { fechar } = usePlayer();
  const { ativa } = useCriancas();

  // Ao entrar e ao sair da Área Kids, o que estava tocando para.
  useEffect(() => {
    fechar();
    return fechar;
  }, [fechar]);

  if (caminho.startsWith("/kids/professor")) return null;
  const aqui = LUGARES.filter(([h]) => caminho.startsWith(h)).sort((a, b) => b[0].length - a[0].length)[0]?.[0];
  const voltar = caminho.startsWith("/kids/jogos/") ? "/kids/jogos" : "/kids";

  return (
    <>
    {/* Nas telas largas sobra espaço dos lados do conteúdo */}
    <div aria-hidden="true" className="hidden xl:block">
      {ENFEITES.map(([nome, lugar]) => (
        <span key={nome} className={`pointer-events-none fixed ${lugar}`}><IconeKids nome={nome} className="kids-balancar h-20 w-20" /></span>
      ))}
    </div>
    <nav aria-label="Área Kids" className="sticky top-0 z-40 bg-white text-zinc-900 shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-2 py-1.5 sm:gap-3 sm:px-4">
        {caminho === "/kids" ? (
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${ativa ? corDa(ativa) : ""}`}>
            {ativa ? <IconeKids nome={ativa.icone} className="h-9 w-9" /> : <Image src={igreja.marca.tulipa} alt="Tulipas Kids" width={25} height={40} className="h-10 w-auto" />}
          </span>
        ) : (
          <Link href={voltar} prefetch aria-label="Voltar" className="grid h-14 w-12 shrink-0 place-items-center rounded-2xl bg-zinc-100 transition active:scale-90 sm:w-16">
            <Icone nome="seta" className="h-8 w-8 rotate-180" />
          </Link>
        )}
        <ul className="flex min-w-0 flex-1 justify-around">
          {LUGARES.map(([href, icone, nome, cor]) => (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                prefetch
                aria-current={aqui === href ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center rounded-2xl text-[10px] font-bold leading-none max-[359px]:text-[8.5px] transition active:scale-90 sm:text-sm ${aqui === href ? cor : ""}`}
              >
                <IconeKids nome={icone} className="mb-1 h-8 w-8" />
                {nome}
              </Link>
            </li>
          ))}
        </ul>
        <SaidaKids cadeado />
      </div>
    </nav>
    </>
  );
}

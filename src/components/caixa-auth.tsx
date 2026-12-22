import Image from "next/image";
import type { ReactNode } from "react";
import { igreja } from "@/config/igreja";
import { Icone, type NomeIcone } from "@/components/icone";

/** Moldura das telas de conta (entrar, cadastro, senha). No celular ocupa a tela toda, sem caixa. */
export function CaixaAuth({ titulo, subtitulo, icone, children, rodape }: { titulo: string; subtitulo?: ReactNode; icone?: NomeIcone; children: ReactNode; rodape?: ReactNode }) {
  return (
    <div className="bg-fundo sm:flex sm:min-h-[70vh] sm:items-center sm:justify-center sm:bg-suave sm:px-5 sm:py-12">
      <div className="w-full sm:max-w-md">
        <div className="px-5 pb-6 pt-8 sm:rounded-3xl sm:bg-fundo sm:p-8 sm:shadow-sm">
          {icone ? (
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amarelo text-4xl" aria-hidden>
              <Icone nome={icone} className="h-8 w-8" />
            </span>
          ) : (
            <Image src={igreja.marca.oficial} alt="" width={1000} height={383} sizes="150px" className="mx-auto h-12 w-auto sm:h-14" />
          )}
          <h1 className="mt-4 text-center font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{titulo}</h1>
          {subtitulo && <p className="mx-auto mt-2 max-w-xs text-center text-apagado">{subtitulo}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {rodape && <div className="border-t border-linha px-5 py-6 sm:mt-4 sm:rounded-3xl sm:border-0 sm:bg-fundo sm:p-6 sm:shadow-sm">{rodape}</div>}
      </div>
    </div>
  );
}

/** Linha "ou com e-mail". */
export function Separador({ texto = "ou com e-mail" }: { texto?: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-apagado">
      <span className="h-px flex-1 bg-linha" /> {texto} <span className="h-px flex-1 bg-linha" />
    </div>
  );
}

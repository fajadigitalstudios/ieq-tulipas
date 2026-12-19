import Link from "next/link";
import { BotaoTocar } from "@/components/player";
import { Icone } from "@/components/icone";
import { IframeYoutube } from "@/components/iframe-youtube";
import { Container } from "@/components/ui";

/** Letra e cifra na tela, em vídeo, sem sair do site. No celular, deitado ocupa a tela toda. */
export function CifraEmVideo({ titulo, artista, youtubeId, cifraVideo, tom }: { titulo: string; artista: string | null; youtubeId: string | null; cifraVideo: string; tom: string | null }) {
  return (
    <Container className="max-w-5xl py-6">
      <Link href="/assistir/cifras" className="text-sm font-semibold underline underline-offset-4">
        ← Letras e cifras
      </Link>
      <h1 className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{titulo}</h1>
      <p className="mt-1 text-apagado">{artista}</p>
      <div className="-mx-5 mt-4 aspect-video overflow-hidden bg-black sm:mx-0 sm:rounded-3xl">
        <IframeYoutube id={cifraVideo} titulo={`${titulo}: letra e cifra`} extra="&playsinline=1" allow="encrypted-media; picture-in-picture; fullscreen" className="h-full w-full" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {tom && <span className="rounded-full bg-amarelo px-4 py-2 text-sm font-bold text-zinc-900">No culto: tom {tom}</span>}
        {youtubeId && (
          <BotaoTocar midia={{ titulo, subtitulo: artista ?? undefined, provedor: "youtube", id: youtubeId }} className="flex min-h-11 items-center gap-2 rounded-full border-2 border-texto px-5 text-sm font-bold">
            <Icone nome="som" className="h-4 w-4" /> Ouvir a música original
          </BotaoTocar>
        )}
      </div>
      <ul className="mt-5 grid gap-2 text-sm text-apagado">
        <li>Para ver maior, toque no quadrado do canto do vídeo e deite o celular.</li>
        <li>Para tocar mais devagar, abra a engrenagem do vídeo e escolha a velocidade.</li>
      </ul>
    </Container>
  );
}

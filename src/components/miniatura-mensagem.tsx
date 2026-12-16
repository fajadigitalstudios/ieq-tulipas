import Image from "next/image";
import { duracao } from "@/lib/tempo";
import { Icone } from "@/components/icone";

type Capa = { capa_url: string | null; midia_id: string | null; midia_provedor: string | null; duracao_seg?: number | null };
const capa = (p: Capa) => p.capa_url ?? (p.midia_provedor === "youtube" && p.midia_id ? `https://i.ytimg.com/vi/${p.midia_id}/hqdefault.jpg` : null);

/** Capa da mensagem (YouTube ou capa enviada) com botão de play e duração. */
export function Miniatura({ p, grande = false }: { p: Capa; grande?: boolean }) {
  const src = capa(p);
  return (
    <span className="relative block aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-950">
      {src ? (
        <Image src={src} alt="" fill sizes={grande ? "(max-width: 768px) 100vw, 700px" : "(max-width: 640px) 70vw, 300px"} className="object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center font-titulo text-2xl tracking-wide text-white/40">IEQ</span>
      )}
      <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
        <span className={`flex items-center justify-center rounded-full bg-black/60 text-white backdrop-blur ${grande ? "h-16 w-16" : "h-9 w-9"}`}><Icone nome="play" className={grande ? "ml-1 h-7 w-7" : "ml-0.5 h-4 w-4"} /></span>
      </span>
      {!!p.duracao_seg && <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 text-[11px] font-semibold text-white">{duracao(p.duracao_seg)}</span>}
    </span>
  );
}

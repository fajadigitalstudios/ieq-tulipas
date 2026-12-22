import { MolduraInstagram } from "@/components/moldura-instagram";
import { Icone } from "@/components/icone";

/**
 * Os posts mais novos do Instagram da igreja, na janela oficial do próprio Instagram (sem chave).
 * shortcut: mostra só os 6 últimos e no desenho do Instagram; com INSTAGRAM_ACCESS_TOKEN eles entram também na galeria.
 */
export function InstagramIgreja({ url, className = "" }: { url: string | null | undefined; className?: string }) {
  const usuario = url?.match(/^https?:\/\/(?:www\.)?instagram\.com\/([\w.]{2,30})\/?/)?.[1];
  if (!usuario) return null;
  return (
    <div className={`@container flex flex-col overflow-hidden rounded-[2.25rem] rounded-br-lg border border-linha bg-white ${className}`}>
      {/* Altura: o cabeçalho do Instagram e duas linhas de três fotos quadradas */}
      <MolduraInstagram scrolling="no" src={`https://www.instagram.com/${usuario}/embed/`} titulo={`Últimos posts do Instagram @${usuario}`} className="block h-[calc(9.4rem+66.7cqw)] w-full" />
      <a href={`https://www.instagram.com/${usuario}/`} target="_blank" rel="noopener noreferrer" className="mt-auto flex min-h-14 items-center justify-center gap-2 bg-zinc-900 px-4 font-bold text-white transition hover:bg-zinc-800">
        <Icone nome="instagram" className="h-6 w-6" /> <span className="notranslate" translate="no">@{usuario}</span>
        <span aria-hidden>›</span>
      </a>
    </div>
  );
}

import Image from "next/image";
import { Icone } from "@/components/icone";
import { SeloComunidade } from "@/components/selo-comunidade";
import { linkInstagram, ramo } from "@/lib/empresas";

export type Empresa = {
  id: string;
  nome: string;
  ramo: string;
  descricao: string | null;
  logo_url: string | null;
  bairro: string | null;
  cidade: string;
  whatsapp: string | null;
  telefone: string | null;
  instagram: string | null;
  site: string | null;
  selo_comunidade: boolean;
  destaque: boolean;
  /** Dados tirados do Google Maps, sem cadastro do dono. */
  origem_publica: boolean;
};

/** Cartão de um negócio no guia. */
export function CartaoEmpresa({ e }: { e: Empresa }) {
  const r = ramo(e.ramo);
  const insta = linkInstagram(e.instagram);
  const whats = e.whatsapp ? `https://wa.me/${e.whatsapp}?text=${encodeURIComponent(`Olá! Vi o ${e.nome} no site da IEQ Tulipas.`)}` : null;
  return (
    <article className={`relative flex h-full flex-col rounded-3xl border p-4 sm:p-5 ${e.destaque ? "border-amarelo bg-amarelo-claro/40" : "border-linha"}`}>
      {e.selo_comunidade && <SeloComunidade tamanho={60} className="absolute -right-1 -top-2 drop-shadow-sm" />}
      <div className="flex items-center gap-3 pr-12">
        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-suave">
          {e.logo_url ? <Image src={e.logo_url} alt="" fill sizes="56px" className="object-cover" /> : <Icone nome={r.icone} className="h-7 w-7 text-apagado" />}
        </span>
        <div className="min-w-0">
          <h3 className="font-bold leading-tight">{e.nome}</h3>
          <p className="text-sm font-semibold text-apagado">{r.rotulo}</p>
        </div>
      </div>
      {e.descricao && <p className="mt-3 text-sm leading-relaxed">{e.descricao}</p>}
      <p className="mt-2 flex items-center gap-1 text-xs text-apagado">
        <Icone nome="pino" className="h-3.5 w-3.5" />
        {[e.bairro, e.cidade].filter(Boolean).join(" · ")}
      </p>
      {e.origem_publica && <p className="mt-1 text-xs text-apagado">Informação pública do Google Maps</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {e.telefone && (
          <a href={`tel:+55${e.telefone}`} className="inline-flex min-h-10 items-center rounded-full border border-linha px-4 text-sm font-semibold">
            Ligar: {e.telefone.replace(/^(\d{2})(\d+)(\d{4})$/, "($1) $2-$3")}
          </a>
        )}
        {whats && (
          <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-black">
            <Icone nome="whatsapp" className="h-4 w-4" /> WhatsApp
          </a>
        )}
        {insta && (
          <a href={insta} target="_blank" rel="noopener noreferrer" aria-label={`Instagram de ${e.nome}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-linear-to-tr from-amarelo via-vermelho to-roxo px-4 text-sm font-semibold text-white">
            <Icone nome="instagram" className="h-4 w-4" /> Instagram
          </a>
        )}
        {e.site && (
          <a href={e.site} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-linha px-4 text-sm font-semibold">
            <Icone nome="externo" className="h-4 w-4" /> Site
          </a>
        )}
      </div>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import { categoriaNoticia, dataNoticia, type NoticiaResumo } from "@/lib/noticias";

/** Chapéu colorido (categoria), no estilo dos portais de notícia. */
export function Chapeu({ categoria, className = "" }: { categoria: string; className?: string }) {
  const [, nome, cor] = categoriaNoticia(categoria);
  return <span className={`text-[11px] font-black uppercase tracking-widest ${cor} ${className}`}>{nome}</span>;
}

function Capa({ n, className, sizes }: { n: NoticiaResumo; className: string; sizes: string }) {
  if (!n.capa_url) return <div className={`${className} bg-gradient-to-br from-amarelo-claro via-suave to-azul-claro`} />;
  return (
    <div className={`${className} relative overflow-hidden bg-suave`}>
      <Image src={n.capa_url} alt="" fill sizes={sizes} className="object-cover transition duration-500 group-hover:scale-105" />
    </div>
  );
}

/** Manchete: a notícia principal, grande, com foto. */
export function Manchete({ n }: { n: NoticiaResumo }) {
  return (
    <Link href={`/blog/${n.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl">
        <Capa n={n} className="aspect-[4/3] sm:aspect-[16/9]" sizes="(min-width: 1024px) 760px, 100vw" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 pt-20 text-white sm:p-6 sm:pt-28">
          <span className="text-[11px] font-black uppercase tracking-widest text-amarelo">{categoriaNoticia(n.categoria)[1]}</span>
          <h2 className="mt-1 text-2xl font-black leading-tight sm:text-4xl">{n.titulo}</h2>
          {n.linha_fina && <p className="mt-2 hidden max-w-2xl text-zinc-200 sm:block">{n.linha_fina}</p>}
        </div>
      </div>
    </Link>
  );
}

/** Notícia com foto em cima (grade). */
export function CartaoNoticia({ n }: { n: NoticiaResumo }) {
  return (
    <Link href={`/blog/${n.slug}`} className="group block">
      <Capa n={n} className="aspect-[16/10] rounded-xl" sizes="(min-width: 1024px) 300px, 50vw" />
      <Chapeu categoria={n.categoria} className="mt-2 block" />
      <h3 className="mt-0.5 font-bold leading-snug group-hover:underline">{n.titulo}</h3>
      <p className="mt-1 text-xs text-apagado">{dataNoticia(n.publicado_em)}</p>
    </Link>
  );
}

/** Linha de lista (manchetes secundárias, com miniatura). */
export function LinhaNoticia({ n }: { n: NoticiaResumo }) {
  return (
    <Link href={`/blog/${n.slug}`} className="group flex gap-3 py-3">
      <Capa n={n} className="aspect-square w-20 shrink-0 rounded-lg sm:w-24" sizes="96px" />
      <span className="min-w-0">
        <Chapeu categoria={n.categoria} />
        <span className="block font-bold leading-snug group-hover:underline">{n.titulo}</span>
      </span>
    </Link>
  );
}

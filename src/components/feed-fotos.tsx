"use client";

import Link from "@/components/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { IframeYoutube } from "@/components/iframe-youtube";
import type { AlbumFeed, FotoFeed } from "@/lib/fotos";
import { postsDasFotos } from "@/lib/posts-fotos";

const POR_VEZ = 9;

function dataCurta(d: string | null) {
  if (!d) return "";
  return new Date(`${d}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

/** Proporção do post: igual ao Instagram, entre 4:5 (em pé) e 1.91:1 (deitada). */
function proporcao(f: FotoFeed) {
  if (!f.largura || !f.altura) return "4 / 5";
  const r = Math.min(1.91, Math.max(0.8, f.largura / f.altura));
  return String(r);
}

function Avatar({ capa, ativo, tamanho = "h-16 w-16" }: { capa: string | null; ativo?: boolean; tamanho?: string }) {
  return (
    <span className={`grid ${tamanho} shrink-0 place-items-center rounded-full p-[3px] ${ativo ? "bg-linear-to-tr from-amarelo via-vermelho to-roxo" : "bg-linha"}`}>
      <span className="block h-full w-full overflow-hidden rounded-full border-2 border-fundo bg-suave">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {capa ? <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover" /> : null}
      </span>
    </span>
  );
}

/** Vídeo do Drive no post: mostra a capa e só carrega o player do Google ao tocar. */
function VideoDrive({ src, titulo }: { src: string; titulo: string }) {
  const [tocar, setTocar] = useState(false);
  if (tocar) return <iframe src={src} title={titulo} allow="autoplay; fullscreen" className="absolute inset-0 h-full w-full" />;
  return (
    <button type="button" onClick={() => setTocar(true)} aria-label={`Assistir ao vídeo: ${titulo}`} className="absolute inset-0 grid place-items-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-black/70 text-white">
        <Icone nome="play" className="h-8 w-8" />
      </span>
    </button>
  );
}

/** Um post: cabeçalho do álbum, a foto (passa para o lado quando o álbum tem várias) e a legenda. */
/** Vídeo de apresentação do álbum: mostra a capa e só carrega o player ao tocar. */
function VideoAlbum({ id, titulo }: { id: string; titulo: string }) {
  const [tocar, setTocar] = useState(false);
  return (
    <div className="relative aspect-video w-full bg-black">
      {tocar ? (
        <IframeYoutube id={id} titulo={titulo} extra="&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" className="absolute inset-0 h-full w-full" />
      ) : (
        <button type="button" onClick={() => setTocar(true)} className="group absolute inset-0" aria-label={`Assistir ao vídeo: ${titulo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-black/70 text-white transition group-hover:scale-110">
              <Icone nome="play" className="h-8 w-8" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

function Post({ album, fotos, inicio, dia }: { album: AlbumFeed; fotos: FotoFeed[]; inicio: number; dia: string | null }) {
  const [i, setI] = useState(0);
  const trilho = useRef<HTMLDivElement>(null);
  const atual = fotos[i];
  const href = album.origem === "instagram" ? atual.link ?? "#" : `/fotos/${album.slug}`;

  async function compartilhar() {
    const url = album.origem === "instagram" ? atual.link ?? location.href : `${location.origin}/fotos/${album.slug}`;
    if (navigator.share) await navigator.share({ title: album.titulo, url }).catch(() => {});
    else await navigator.clipboard?.writeText(url);
  }

  return (
    <article className="border-b border-linha pb-4 sm:rounded-2xl sm:border sm:pb-3">
      <header className="flex items-center gap-3 px-3 py-2.5">
        <Avatar capa={album.capa} tamanho="h-9 w-9" ativo />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{album.titulo}</p>
          <p className="truncate text-xs text-apagado">{album.origem === "instagram" ? "Instagram" : dataCurta(dia) || "IEQ Tulipas"}</p>
        </div>
        {fotos.length > 1 && <span className="rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">{i + 1}/{fotos.length}</span>}
      </header>
      {album.video && inicio === 0 && <VideoAlbum id={album.video} titulo={album.titulo} />}
      {!!fotos.length && (
      <div
        ref={trilho}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto bg-black [scrollbar-width:none]"
      >
        {fotos.map((f, n) => (
          <div key={f.id} className="relative w-full shrink-0 snap-center" style={{ aspectRatio: proporcao(fotos[0]) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt={f.legenda ?? `${album.titulo}, foto ${inicio + n + 1}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            {f.player && <VideoDrive src={f.player} titulo={album.titulo} />}
          </div>
        ))}
      </div>
      )}
      {fotos.length > 1 && (
        <div className="mt-2 flex justify-center gap-1" aria-hidden>
          {fotos.map((f, n) => (
            <span key={f.id} className={`h-1.5 w-1.5 rounded-full ${n === i ? "bg-azul" : "bg-linha"}`} />
          ))}
        </div>
      )}
      <div className="flex items-center gap-4 px-3 pt-2">
        <button type="button" onClick={compartilhar} aria-label="Compartilhar" className="grid h-10 w-10 place-items-center rounded-full hover:bg-suave">
          <Icone nome="compartilhar" className="h-6 w-6" />
        </button>
        {atual && <a href={atual.player ?? atual.url} download target="_blank" rel="noopener noreferrer" aria-label={atual.player ? "Abrir o vídeo" : "Abrir a foto em tamanho grande"} className="grid h-10 w-10 place-items-center rounded-full hover:bg-suave">
          <Icone nome="baixar" className="h-6 w-6" />
        </a>}
        <Link href={href} className="ml-auto text-sm font-semibold underline-offset-4 hover:underline">
          {album.origem === "instagram" ? "Ver no Instagram" : "Ver álbum"}
        </Link>
      </div>
      {(atual?.legenda || album.descricao) && (
        <p className="line-clamp-3 px-3 pt-1 text-sm">
          <strong>{album.titulo}</strong> {atual?.legenda ?? album.descricao}
        </p>
      )}
    </article>
  );
}

/**
 * Fotos no jeito do Instagram: álbuns como "destaques" redondos no alto, busca,
 * e o feed rolando para baixo (cada álbum vira posts com até 10 fotos para passar de lado).
 */
export function FeedFotos({ albuns, inicial, instagram }: { albuns: AlbumFeed[]; inicial?: string; instagram: string | null }) {
  const [escolhido, setEscolhido] = useState<string | null>(inicial ?? null);
  const [busca, setBusca] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [modo, setModo] = useState<"feed" | "grade">("feed");
  const [qtd, setQtd] = useState(POR_VEZ);
  const fim = useRef<HTMLDivElement>(null);

  const termo = busca.trim().toLowerCase();
  const visiveis = useMemo(
    () => albuns.filter((a) => (!escolhido || a.slug === escolhido) && (!termo || `${a.titulo} ${a.descricao ?? ""} ${a.fotos.map((f) => f.legenda ?? "").join(" ")}`.toLowerCase().includes(termo))),
    [albuns, escolhido, termo],
  );
  const posts = useMemo(() => postsDasFotos(visiveis), [visiveis]);
  const grade = useMemo(() => posts.flatMap((p) => p.fotos.map((f) => ({ f, a: p.album }))), [posts]);

  useEffect(() => {
    const el = fim.current;
    if (!el) return;
    const obs = new IntersectionObserver((e) => e[0].isIntersecting && setQtd((q) => q + POR_VEZ), { rootMargin: "800px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const escolher = (slug: string | null) => {
    setEscolhido(slug);
    setQtd(POR_VEZ);
    history.replaceState(null, "", slug ? `/fotos?album=${slug}` : "/fotos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-xl">
      {/* Barra do alto: título, busca e modo */}
      <div className="sticky top-14 z-20 flex items-center gap-2 border-b border-linha bg-fundo/95 px-3 py-2 backdrop-blur sm:top-16">
        {buscando ? (
          <label className="flex flex-1 items-center gap-2 rounded-xl bg-suave px-3">
            <Icone nome="lupa" className="h-5 w-5 text-apagado" />
            <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar álbum, culto, evento…" className="min-h-11 flex-1 bg-transparent outline-none" />
          </label>
        ) : (
          <h1 className="flex-1 font-titulo text-3xl tracking-wide">Fotos e vídeos</h1>
        )}
        <button type="button" onClick={() => { setBuscando((b) => !b); setBusca(""); }} aria-label={buscando ? "Fechar busca" : "Buscar"} className="grid h-11 w-11 place-items-center rounded-full hover:bg-suave">
          <Icone nome={buscando ? "fechar" : "lupa"} className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => setModo((m) => (m === "feed" ? "grade" : "feed"))} aria-label={modo === "feed" ? "Ver em grade" : "Ver em lista"} className="grid h-11 w-11 place-items-center rounded-full hover:bg-suave">
          <Icone nome={modo === "feed" ? "imagem" : "lista"} className="h-6 w-6" />
        </button>
      </div>

      {/* Destaques: cada álbum é uma bolinha */}
      <ul className="flex gap-3 overflow-x-auto px-3 py-4 [scrollbar-width:none]">
        <li className="shrink-0">
          <button type="button" onClick={() => escolher(null)} className="flex w-[4.5rem] flex-col items-center gap-1">
            <span className={`grid h-16 w-16 place-items-center rounded-full p-[3px] ${!escolhido ? "bg-linear-to-tr from-amarelo via-vermelho to-roxo" : "bg-linha"}`}>
              <span className="grid h-full w-full place-items-center rounded-full border-2 border-fundo bg-zinc-900 text-amarelo">
                <Icone nome="camera" className="h-6 w-6" />
              </span>
            </span>
            <span className={`w-full truncate text-center text-xs ${!escolhido ? "font-bold" : ""}`}>Todos</span>
          </button>
        </li>
        {instagram && (
          <li className="shrink-0">
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="flex w-[4.5rem] flex-col items-center gap-1">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-vermelho text-white">
                <Icone nome="instagram" className="h-8 w-8" />
              </span>
              <span className="w-full truncate text-center text-xs">Instagram</span>
            </a>
          </li>
        )}
        {albuns.map((a) => (
          <li key={a.slug} className="shrink-0">
            <button type="button" onClick={() => escolher(a.slug)} className="flex w-[4.5rem] flex-col items-center gap-1">
              <Avatar capa={a.capa} ativo={escolhido === a.slug} />
              <span className={`line-clamp-2 w-full text-center text-xs leading-tight ${escolhido === a.slug ? "font-bold" : ""}`}>{a.titulo.replace(/^Cultos? de /, "")}</span>
            </button>
          </li>
        ))}
      </ul>

      {!posts.length && <p className="px-6 py-16 text-center text-apagado">{termo ? `Nada encontrado para “${busca}”.` : "Os primeiros álbuns chegam em breve."}</p>}

      {modo === "feed" ? (
        <div className="space-y-4 sm:space-y-6">
          {posts.slice(0, qtd).map((p) => (
            <Post key={`${p.album.slug}-${p.inicio}`} album={p.album} fotos={p.fotos} inicio={p.inicio} dia={p.dia} />
          ))}
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-0.5">
          {grade.slice(0, qtd * 4).map(({ f, a }) => (
            <li key={f.id} className="relative aspect-square bg-suave">
              <button type="button" onClick={() => { escolher(a.slug); setModo("feed"); }} className="absolute inset-0" aria-label={`Abrir ${a.titulo}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                {f.player && <Icone nome="play" className="absolute right-1.5 top-1.5 h-6 w-6 rounded-full bg-black/70 p-1 text-white" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div ref={fim} className="h-10" />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FaixasPlaylist } from "@/components/faixas-playlist";
import type { Midia } from "@/components/player";

export const metadata: Metadata = { title: "Minhas músicas", robots: { index: false } };

/** A playlist pessoal: tudo o que a pessoa curtiu. Só ela vê. */
export default async function MinhasMusicas() {
  const db = await criarClienteServidor();
  const { data: claims } = await db.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/entrar?voltar=/perfil/musicas");
  const { data } = await db.from("musicas_curtidas").select("midia_id, titulo, artista").order("criado_em", { ascending: false }).limit(2000);
  const musicas: Midia[] = (data ?? []).map((m) => ({ provedor: "youtube", id: m.midia_id, titulo: m.titulo, subtitulo: m.artista ?? undefined }));

  return (
    <div className="bg-[#0d1f40] text-white">
      <header className="bg-gradient-to-b from-roxo to-[color-mix(in_srgb,var(--color-roxo)_55%,#0d1f40)]">
        <div className="mx-auto max-w-6xl px-5 pb-6 pt-4 sm:pb-8">
          <Link href="/perfil" className="inline-flex items-center gap-1 rounded-full bg-black/30 px-3 py-1.5 text-sm font-semibold hover:bg-black/50">
            ← Perfil
          </Link>
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:gap-7">
            <span className="flex aspect-square w-48 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-roxo via-azul to-vermelho shadow-[0_8px_40px_rgba(0,0,0,.55)] sm:w-56">
              <svg viewBox="0 0 24 24" className="h-20 w-20 text-white" fill="currentColor" aria-hidden>
                <path d="M12 20.5c-4-3.1-8.5-6.6-8.5-11.2C3.5 6.1 5.9 4 8.5 4c1.6 0 2.8.8 3.5 2 .7-1.2 1.9-2 3.5-2 2.6 0 5 2.1 5 5.3 0 4.6-4.5 8.1-8.5 11.2z" />
              </svg>
            </span>
            <div className="w-full">
              <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Playlist · só você vê</p>
              <h1 className="mt-1 font-titulo text-5xl leading-[0.9] tracking-wide sm:text-7xl">Minhas músicas</h1>
              <p className="mt-2 text-sm opacity-80">
                {musicas.length} {musicas.length === 1 ? "música curtida" : "músicas curtidas"}
              </p>
            </div>
          </div>
        </div>
      </header>
      <section className="bg-gradient-to-b from-[color-mix(in_srgb,var(--color-roxo)_25%,#0d1f40)] to-[#0d1f40] to-[260px]">
        <div className="mx-auto max-w-6xl px-3 pb-12 sm:px-5">
          {musicas.length ? (
            <FaixasPlaylist itens={musicas} duracoes={musicas.map(() => null)} />
          ) : (
            <div className="py-12 text-center">
              <p className="text-xl font-bold">Sua playlist começa com um coração</p>
              <p className="mx-auto mt-2 max-w-md text-white/60">Enquanto ouve, toque no ♡ da música (na lista ou no player). Ela vem parar aqui, e você ouve quando quiser.</p>
              <Link href="/assistir/louvores" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-amarelo px-6 font-bold text-texto">
                Ver playlists de louvores
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

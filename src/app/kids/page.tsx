import type { Metadata } from "next";
import Image from "next/image";
import { criarClienteServidor } from "@/lib/supabase/server";
import { igreja } from "@/config/igreja";
import { SaidaKids } from "@/components/saida-kids";
import Link from "next/link";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { MUSICAS } from "@/components/kids/musicas";

export const metadata: Metadata = { title: "Área Kids" };

const cores = ["bg-vermelho", "bg-amarelo", "bg-azul", "bg-roxo"];
const icones: Record<string, string> = { historia: "📖", video: "🎬", musica: "🎵", jogo: "🧩" };

/** Área Kids: sem cadastro de criança, sem anúncios, sem links para fora. */
export default async function Kids() {
  const supabase = await criarClienteServidor();
  const { data: itens } = await supabase.from("kids_conteudos").select("*").order("ordem");

  return (
    <div className="min-h-dvh bg-gradient-to-b from-azul to-roxo pb-10 text-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
        <span className="flex items-center gap-2">
          <Image src={igreja.marca.tulipaBranco} alt="" width={25} height={40} className="h-10 w-auto" />
          <span className="font-titulo text-3xl tracking-wide">Tulipas Kids</span>
        </span>
        <SaidaKids />
      </div>
      <div className="mx-auto max-w-4xl px-5">
        <h1 className="font-titulo text-6xl leading-none tracking-wide">Oi! Vamos aprender da Bíblia?</h1>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {itens?.map((it, i) => (
            <li key={it.id} className={`rounded-3xl ${cores[i % 4]} p-5 shadow-lg`}>
              <span className="text-5xl" aria-hidden="true">
                {icones[it.tipo] ?? "⭐"}
              </span>
              <p className="mt-2 text-xl font-bold">{it.titulo}</p>
              <p className="text-sm opacity-90">{it.descricao}</p>
            </li>
          ))}
        </ul>
        <Link href="/kids/musicas" className="mt-8 flex items-center justify-between gap-4 rounded-3xl bg-red-500 p-6 text-white shadow-lg transition active:scale-95">
          <span>
            <span className="block font-titulo text-5xl leading-none tracking-wide">Músicas 📺</span>
            <span className="mt-1 block text-lg font-semibold">{MUSICAS.length} músicas para cantar e dançar</span>
          </span>
          <span className="text-6xl" aria-hidden="true">🎵💃🙌</span>
        </Link>
        <Link href="/kids/jogos" className="mt-4 flex items-center justify-between gap-4 rounded-3xl bg-amarelo p-6 text-texto shadow-lg transition active:scale-95">
          <span>
            <span className="block font-titulo text-5xl leading-none tracking-wide">Jogos 🎮</span>
            <span className="mt-1 block text-lg font-semibold">{JOGOS_KIDS.length} joguinhos da Bíblia para brincar</span>
          </span>
          <span className="text-6xl" aria-hidden="true">{JOGOS_KIDS.slice(0, 3).map((j) => j.emoji).join("")}</span>
        </Link>
      </div>
    </div>
  );
}

import type { NomeIcone } from "@/components/icone";

/** Estilos do karaokê: cada um é uma playlist, com as suas luzes de palco. */
export const ESTILOS_KARAOKE: { id: string; nome: string; icone: NomeIcone; cor: string; luz: [string, string] }[] = [
  { id: "adoracao", nome: "Adoração", icone: "pomba", cor: "from-violet-600 to-fuchsia-950", luz: ["#a855f7", "#f472b6"] },
  { id: "animado", nome: "Louvor animado", icone: "danca", cor: "from-orange-600 to-rose-950", luz: ["#f97316", "#f43f5e"] },
  { id: "pentecostal", nome: "Pentecostal", icone: "chama", cor: "from-red-600 to-orange-950", luz: ["#ef4444", "#fbbf24"] },
  { id: "sertanejo", nome: "Sertanejo gospel", icone: "estrela", cor: "from-amber-700 to-stone-950", luz: ["#f59e0b", "#fb923c"] },
  { id: "forro", nome: "Forró gospel", icone: "festa", cor: "from-yellow-700 to-red-950", luz: ["#facc15", "#ef4444"] },
  { id: "pagode", nome: "Pagode e samba", icone: "som", cor: "from-emerald-600 to-teal-950", luz: ["#34d399", "#facc15"] },
  { id: "rock", nome: "Rock gospel", icone: "brilho", cor: "from-zinc-600 to-black", luz: ["#e4e4e7", "#ef4444"] },
  { id: "rap", nome: "Rap e trap", icone: "aspas", cor: "from-lime-700 to-green-950", luz: ["#a3e635", "#22d3ee"] },
  { id: "harpa", nome: "Harpa Cristã", icone: "harpa", cor: "from-yellow-600 to-amber-950", luz: ["#fbbf24", "#fef3c7"] },
  { id: "classicos", nome: "Clássicos", icone: "musica", cor: "from-pink-600 to-purple-950", luz: ["#ec4899", "#a855f7"] },
];
export type MusicaKaraoke = { id: string; titulo: string; artista: string | null; estilo: string; youtube_id: string };

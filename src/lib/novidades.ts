import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { Novidade } from "@/lib/sino";
import type { Database } from "@/lib/supabase/database.types";

const ler = unstable_cache(async (): Promise<Novidade[]> => {
  const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await db.rpc("novidades_do_sino");
  if (error) throw error; // erro não fica guardado
  return data;
}, ["novidades-do-sino"], { revalidate: 300 });

/** Guardada por 5 minutos e lida sem conta: é igual para todo mundo. */
export const novidadesDoSino = () => ler().catch((): Novidade[] => []);

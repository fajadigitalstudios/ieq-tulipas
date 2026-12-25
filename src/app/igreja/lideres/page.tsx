import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import { Anuario, type PessoaAnuario } from "@/components/anuario";
import { Container, TopoPagina } from "@/components/ui";
import { igreja } from "@/config/igreja";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Líderes da Igreja Quadrangular Tulipas", description: "O anuário dos líderes da IEQ Tulipas, em Jundiaí: foto, nome e o que cada pessoa faz na igreja." };

/** Letra de mão das frases, só nesta página. */
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: "600" });

export default async function Lideres() {
  const db = await criarClienteServidor();
  const [{ data: pastores }, { data: lideres }] = await Promise.all([
    db.from("pastores").select("id, nome, funcao, foto_url").eq("status", "publicado").order("ordem"),
    db.from("anuario").select("id, nome, cargos, frase, foto_url").eq("status", "publicado").order("ordem").order("nome"),
  ]);
  const pessoas: PessoaAnuario[] = [
    ...(pastores ?? []).map((p) => ({ id: p.id, nome: p.nome, cargos: [p.funcao], frase: null, foto: p.foto_url ?? (p.nome === igreja.pastor.nome ? igreja.pastor.fotos[0].src : null) })),
    ...(lideres ?? []).map((l) => ({ id: l.id, nome: l.nome, cargos: l.cargos, frase: l.frase, foto: l.foto_url })),
  ];

  return (
    <div className={`${caveat.variable} overflow-x-clip`}>
      <TopoPagina titulo="Nossos líderes" resumo="Quem serve e cuida da nossa família. Toque na capa para abrir." voltar={{ href: "/igreja", rotulo: "Igreja" }} icone="pessoas" />
      <Container className="py-8 sm:py-12">
        <Anuario pessoas={pessoas} ano={new Date().getFullYear()} />
      </Container>
    </div>
  );
}

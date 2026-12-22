import { noAr } from "@/lib/mensagens";
import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Botao, Cartao, Grade } from "@/components/ui";
import { criarClienteServidor } from "@/lib/supabase/server";
import { hora } from "@/lib/tempo";

/** Página do QR Code do culto: endereço fixo, conteúdo trocado pelo painel. */
export const metadata: Metadata = { title: "Hoje" };

export default async function Hoje() {
  const supabase = await criarClienteServidor();
  // Dia de hoje em Brasília (UTC-3, sem horário de verão)
  const hojeSP = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const inicioDia = new Date(`${hojeSP}T00:00:00-03:00`);
  const fimDia = new Date(inicioDia.getTime() + 86_400_000);
  const { data: eventos } = await supabase.from("eventos").select("slug, titulo, inicio, local").eq("visibilidade", "publico").or(noAr()).gte("inicio", inicioDia.toISOString()).lt("inicio", fimDia.toISOString()).order("inicio");

  return (
    <PaginaCms icone="sino" slug="hoje">
      {!!eventos?.length && (
        <div className="mt-8">
          <Grade colunas={2}>
            {eventos.map((e) => (
              <Cartao key={e.slug} href={`/agenda/${e.slug}`} rotulo={hora(e.inicio)} titulo={e.titulo} texto={e.local} />
            ))}
          </Grade>
        </div>
      )}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Botao href="/sou-novo">É minha primeira vez</Botao>
        <Botao href="/oracoes" variante="contorno">Pedido de oração</Botao>
        <Botao href="/kids" variante="contorno">Área Kids</Botao>
        <Botao href="/igreja/contribua" variante="contorno">Contribuir</Botao>
      </div>
    </PaginaCms>
  );
}

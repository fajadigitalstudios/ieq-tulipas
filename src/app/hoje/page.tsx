import { noAr } from "@/lib/mensagens";
import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Botao, Cartao, Container, Grade } from "@/components/ui";
import { configuracao, proximosEventos, type Horario } from "@/lib/dados";
import { proximoCulto } from "@/lib/horarios";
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

  // Dia sem programação: mostra quando é o próximo culto
  const proximo = eventos?.length ? null : proximoCulto((await configuracao<Horario[]>("horarios")).valor, await proximosEventos(8, "culto"));

  const topo = (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      {proximo && (
        <p className="rounded-3xl rounded-br-lg bg-areia p-5">
          <span className="block font-semibold">Hoje não tem culto marcado. O próximo é:</span>
          <span className="mt-1 block font-titulo text-3xl leading-none tracking-wide">{proximo.quando} às {proximo.hora.replace(":", "h")}</span>
          <span className="mt-1 block">{proximo.nome}</span>
        </p>
      )}
      {!!eventos?.length && (
        <div>
          <Grade colunas={2}>
            {eventos.map((e) => (
              <Cartao key={e.slug} href={`/agenda/${e.slug}`} rotulo={hora(e.inicio)} titulo={e.titulo} texto={e.local} />
            ))}
          </Grade>
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Botao href="/visitante">Sou visitante: deixar meu contato</Botao>
        <Botao href="/sou-novo" variante="contorno">É minha primeira vez</Botao>
        <Botao href="/estudar/biblia" variante="contorno">Abrir a Bíblia</Botao>
        <Botao href="/hoje/anotar" variante="contorno">Anotar a pregação</Botao>
        <Botao href="/pergunta-ao-pastor" variante="contorno">Pergunta para o pastor</Botao>
        <Botao href="/oracoes" variante="contorno">Pedido de oração</Botao>
        <Botao href="/ajuda" variante="contorno">Mural de ajuda</Botao>
        <Botao href="/kids" variante="contorno">Área Kids</Botao>
        <Botao href="/igreja/contribua" variante="contorno">Contribuir</Botao>
      </div>
    </Container>
  );

  return <PaginaCms icone="sino" slug="hoje" antes={topo} />;
}

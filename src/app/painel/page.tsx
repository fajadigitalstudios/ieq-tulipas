import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Cartao, Container, EmConstrucao, Grade, Subtitulo } from "@/components/ui";

export const metadata: Metadata = { title: "Painel" };

export default async function Painel() {
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: fila }, { count: eventos }, { count: interesses }] = await Promise.all([
    supabase.rpc("fila_moderacao"),
    supabase.from("eventos").select("id", { count: "exact", head: true }).gte("inicio", new Date().toISOString()),
    supabase.from("grupo_interesses").select("id", { count: "exact", head: true }).eq("atendido", false),
  ]);
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente").length;

  return (
    <Container className="py-10">
      <Subtitulo>Olá, {usuario?.perfil?.nome?.split(" ")[0] ?? "equipe"}</Subtitulo>
      <div className="mt-6">
        <Grade colunas={3}>
          <Cartao href="/painel/moderacao" rotulo="Moderação" titulo={`${pendentes} aguardando`} texto="Pedidos de oração e testemunhos." />
          <Cartao rotulo="Agenda" titulo={`${eventos ?? 0} eventos futuros`} />
          <Cartao rotulo="Grupos" titulo={`${interesses ?? 0} interessados`} texto="Pessoas que querem participar de um grupo." />
          <Cartao href="/painel/qr" rotulo="Culto" titulo="QR Code da página Hoje" texto="Endereço fixo, conteúdo trocado aqui." />
        </Grade>
      </div>
      <div className="mt-10">
        <EmConstrucao
          etapa={2}
          titulo="Editor de conteúdo"
          texto="Telas para editar pastores, história, grupos, agenda, pregações, cursos e páginas pelo celular. Hoje o conteúdo é editado direto no banco."
        />
      </div>
    </Container>
  );
}

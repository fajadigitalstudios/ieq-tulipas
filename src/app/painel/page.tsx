import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Cartao, Container, Grade, Subtitulo } from "@/components/ui";
import { Aviso } from "@/components/aviso";

export const metadata: Metadata = { title: "Painel" };

export default async function Painel({ searchParams }: PageProps<"/painel">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: fila }, { count: eventos }, { count: interesses }] = await Promise.all([
    supabase.rpc("fila_moderacao"),
    supabase.from("eventos").select("id", { count: "exact", head: true }).gte("inicio", new Date().toISOString()),
    supabase.from("grupo_interesses").select("id", { count: "exact", head: true }).eq("atendido", false),
  ]);
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente").length;
  const editor = usuario?.eAdmin || usuario?.papeis.includes("editor");

  return (
    <Container className="py-10">
      {sp.sem_permissao && (
        <div className="mb-4">
          <Aviso tipo="erro">Sua conta não tem permissão para essa tela. Peça a um administrador.</Aviso>
        </div>
      )}
      <Subtitulo>Olá, {usuario?.perfil?.nome?.split(" ")[0] ?? "equipe"}</Subtitulo>

      {editor && (
        <div className="mt-6">
          <Grade colunas={3}>
            <Cartao href="/painel/conteudo" rotulo="Editar o site" titulo="Conteúdo" texto="Pastores, história, grupos, agenda, pregações, cursos, kids e páginas." />
            <Cartao href="/painel/configuracoes" rotulo="Geral" titulo="Dados da igreja" texto="Endereço, WhatsApp, redes, horários dos cultos e Pix." />
            {usuario?.eAdmin && <Cartao href="/painel/pessoas" rotulo="Equipe" titulo="Pessoas e papéis" texto="Quem pode editar, moderar e ensinar." />}
          </Grade>
        </div>
      )}

      <div className="mt-6">
        <Grade colunas={3}>
          <Cartao href="/painel/moderacao" rotulo="Moderação" titulo={`${pendentes} aguardando`} texto="Pedidos de oração e testemunhos." />
          <Cartao href={editor ? "/painel/conteudo/eventos" : undefined} rotulo="Agenda" titulo={`${eventos ?? 0} eventos futuros`} />
          <Cartao href="/painel/interessados" rotulo="Grupos" titulo={`${interesses ?? 0} interessados`} texto="Pessoas que querem participar de um grupo." />
          <Cartao href="/painel/qr" rotulo="Culto" titulo="QR Code da página Hoje" texto="Endereço fixo, conteúdo trocado aqui." />
        </Grade>
      </div>
    </Container>
  );
}

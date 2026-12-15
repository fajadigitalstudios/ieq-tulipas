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
  const editor = !!usuario?.eEditor;
  const agenda = editor || !!usuario?.eSecretaria || !!usuario?.eLider;
  const moderador = !!usuario?.eAdmin || !!usuario?.papeis.includes("moderador");
  const papeisTexto = [
    usuario?.eAdmin && "Super admin",
    usuario?.papeis.includes("secretaria") && !usuario?.eAdmin && "Secretaria",
    usuario?.eLider && `Líder de ${usuario.gruposLiderados.length > 1 ? `${usuario.gruposLiderados.length} grupos` : "grupo"}`,
  ].filter(Boolean).join(" · ");

  return (
    <Container className="py-10">
      {sp.sem_permissao && (
        <div className="mb-4">
          <Aviso tipo="erro">Sua conta não tem permissão para essa tela. Peça a um administrador.</Aviso>
        </div>
      )}
      <Subtitulo>Olá, {usuario?.perfil?.nome?.split(" ")[0] ?? "equipe"}</Subtitulo>
      {papeisTexto && <p className="mt-1 text-apagado">Seu acesso: {papeisTexto}</p>}

      {editor && (
        <div className="mt-6">
          <Grade colunas={3}>
            <Cartao href="/painel/conteudo" rotulo="Editar o site" titulo="Conteúdo" texto="Pastores, história, grupos, agenda, pregações, cursos, kids e páginas." />
            <Cartao href="/painel/configuracoes" rotulo="Geral" titulo="Dados da igreja" texto="Endereço, WhatsApp, redes, horários dos cultos e Pix." />
            {usuario?.eAdmin && <Cartao href="/painel/pessoas" rotulo="Equipe" titulo="Pessoas e acessos" texto="Super admins, secretaria e líderes de grupo." />}
          </Grade>
        </div>
      )}

      <div className="mt-6">
        <Grade colunas={3}>
          {agenda && <Cartao href="/painel/conteudo/eventos" rotulo="Agenda" titulo={`${eventos ?? 0} eventos futuros`} texto={editor || usuario?.eSecretaria ? "Cultos e eventos da igreja." : "Eventos dos seus grupos."} />}
          {!editor && usuario?.eLider && <Cartao href="/painel/conteudo/grupos" rotulo="Grupo" titulo={usuario.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo"} texto="Texto, fotos, dia, horário e local." />}
          {moderador && <Cartao href="/painel/moderacao" rotulo="Moderação" titulo={`${pendentes} aguardando`} texto="Pedidos de oração e testemunhos." />}
          {(editor || usuario?.eLider) && <Cartao href="/painel/interessados" rotulo="Grupos" titulo={`${interesses ?? 0} interessados`} texto="Pessoas que querem participar de um grupo." />}
          {editor && <Cartao href="/painel/qr" rotulo="Culto" titulo="QR Code da página Hoje" texto="Endereço fixo, conteúdo trocado aqui." />}
        </Grade>
      </div>
    </Container>
  );
}

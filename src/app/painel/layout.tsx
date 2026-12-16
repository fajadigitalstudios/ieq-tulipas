import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { PainelNav } from "@/components/painel-nav";

/** Painel da equipe: super admin, secretaria, líderes de grupo (e papéis antigos). Cada um vê só o que pode mexer. */
export default async function LayoutPainel({ children }: LayoutProps<"/painel">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/painel");
  if (!usuario.eEquipe) redirect("/perfil");

  const u = usuario;
  const itens: [string, string, string][] = [
    ["/painel", "🏠", "Início"],
    ...(u.eAdmin || u.papeis.includes("moderador") ? [["/painel/moderacao", "✅", "Moderação"] as [string, string, string]] : []),
    ...(u.eEditor ? [["/painel/conteudo", "✏️", "Conteúdo"], ["/painel/configuracoes", "⛪", "Dados da igreja"]] as [string, string, string][] : []),
    ...(!u.eEditor && (u.eSecretaria || u.eLider) ? [["/painel/conteudo/eventos", "📅", "Agenda"] as [string, string, string]] : []),
    ...(!u.eEditor && u.eLider ? [["/painel/conteudo/grupos", "🤝", u.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo"] as [string, string, string]] : []),
    ...(u.eEditor || u.eLider ? [["/painel/interessados", "🙋", "Interessados"] as [string, string, string]] : []),
    ...(u.eEditor ? [["/painel/qr", "📱", "QR Code"] as [string, string, string]] : []),
    ...(u.eAdmin ? [["/painel/pessoas", "👥", "Pessoas e acessos"], ["/painel/historico", "🕓", "Histórico"]] as [string, string, string][] : []),
  ];
  return (
    <>
      <PainelNav itens={itens} />
      {children}
    </>
  );
}

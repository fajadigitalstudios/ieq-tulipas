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
    ["/painel", "casa", "Início"],
    ...(u.eAdmin || u.papeis.includes("moderador") ? [["/painel/moderacao", "check", "Moderação"] as [string, string, string]] : []),
    ...(u.eEditor ? [["/painel/conteudo", "editar", "Conteúdo"], ["/painel/configuracoes", "igreja", "Dados da igreja"]] as [string, string, string][] : []),
    ...(!u.eEditor && (u.eSecretaria || u.eLider) ? [["/painel/conteudo/eventos", "calendario", "Agenda"] as [string, string, string]] : []),
    ...(!u.eEditor && u.eLider ? [["/painel/conteudo/grupos", "pessoas", u.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo"] as [string, string, string]] : []),
    ...(!u.eEditor && !u.eLider && u.eColaborador ? [["/painel/grupos", "pessoas", u.gruposColaborados.length > 1 ? "Meus grupos" : "Meu grupo"] as [string, string, string]] : []),
    ...(!u.eEditor && u.eProfessor ? [["/painel/conteudo/cursos", "capelo", "Trilhas"] as [string, string, string]] : []),
    ...(u.eEditor || u.eLider ? [["/painel/interessados", "ola", "Interessados"] as [string, string, string]] : []),
    ["/painel/material", "documento", "Material de apoio"],
    ...(u.eEditor ? [["/painel/qr", "celular", "QR Code"] as [string, string, string]] : []),
    ...(u.eAdmin ? [["/painel/pessoas", "usuario", "Pessoas e acessos"], ["/painel/historico", "relogio", "Histórico"]] as [string, string, string][] : []),
  ];
  return (
    <>
      <PainelNav itens={itens} />
      {children}
    </>
  );
}

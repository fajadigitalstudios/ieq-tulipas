import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";

/** Painel da equipe: super admin, secretaria, líderes de grupo (e papéis antigos). Cada um vê só o que pode mexer. */
export default async function LayoutPainel({ children }: LayoutProps<"/painel">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/painel");
  if (!usuario.eEquipe) redirect("/perfil");

  const u = usuario;
  const itens = [
    ["/painel", "Resumo"],
    ...(u.eEditor ? [["/painel/conteudo", "Conteúdo"], ["/painel/configuracoes", "Dados da igreja"]] : []),
    ...(!u.eEditor && (u.eSecretaria || u.eLider) ? [["/painel/conteudo/eventos", "Agenda"]] : []),
    ...(!u.eEditor && u.eLider ? [["/painel/conteudo/grupos", u.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo"]] : []),
    ...(u.eAdmin || u.papeis.includes("moderador") ? [["/painel/moderacao", "Moderação"]] : []),
    ...(u.eEditor || u.eLider ? [["/painel/interessados", "Interessados"]] : []),
    ...(u.eEditor ? [["/painel/qr", "QR Code"]] : []),
    ...(u.eAdmin ? [["/painel/pessoas", "Pessoas e acessos"], ["/painel/historico", "Histórico"]] : []),
  ];
  return (
    <>
      <div className="border-b border-linha bg-texto text-fundo">
        <Container className="flex items-center gap-1 overflow-x-auto py-2">
          <span className="mr-3 font-titulo text-2xl tracking-wide">Painel</span>
          {itens.map(([href, r]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold hover:bg-zinc-800">
              {r}
            </Link>
          ))}
        </Container>
      </div>
      {children}
    </>
  );
}

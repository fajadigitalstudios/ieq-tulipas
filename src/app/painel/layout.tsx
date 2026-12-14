import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";

/** Painel da equipe: só quem tem algum papel (admin, editor, moderador, instrutor, líder). */
export default async function LayoutPainel({ children }: LayoutProps<"/painel">) {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/painel");
  if (!usuario.eEquipe) redirect("/perfil");

  const editor = usuario.eAdmin || usuario.papeis.includes("editor");
  const itens = [
    ["/painel", "Resumo"],
    ...(editor ? [["/painel/conteudo", "Conteúdo"], ["/painel/configuracoes", "Dados da igreja"]] : []),
    ["/painel/moderacao", "Moderação"],
    ["/painel/interessados", "Interessados"],
    ["/painel/qr", "QR Code"],
    ...(usuario.eAdmin ? [["/painel/pessoas", "Pessoas"], ["/painel/historico", "Histórico"]] : []),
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

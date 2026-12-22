import type { Metadata } from "next";
import Link from "@/components/link";
import { usuarioAtual } from "@/lib/auth";
import { aceitarConvite } from "@/lib/acoes/convites";
import { criarClienteServidor } from "@/lib/supabase/server";
import { CaixaAuth } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm } from "@/components/ui";

// O link é pessoal: fora do Google e sem passar o endereço para outros sites
export const metadata: Metadata = { title: "Convite", robots: { index: false, follow: false }, referrer: "no-referrer" };

const NAO_VALE: Record<string, string> = {
  usado: "Este convite já foi usado. Peça um novo a quem convidou você.",
  cancelado: "Este convite foi cancelado. Fale com quem convidou você.",
  vencido: "Este convite venceu. Peça um novo a quem convidou você.",
};

export default async function Convite({ params, searchParams }: PageProps<"/convite/[token]">) {
  const { token } = await params;
  const sp = await searchParams;
  let c: { situacao: string; nome?: string } = { situacao: "inexistente" };
  if (/^[0-9a-f]{64}$/.test(token)) {
    const db = await criarClienteServidor();
    const { data } = await db.rpc("ver_convite", { p_token: token });
    if (data) c = data as typeof c;
  }
  const u = await usuarioAtual();

  if (c.situacao !== "valido" && c.situacao !== "seu")
    return (
      <CaixaAuth titulo="Convite" icone="envelope" subtitulo={NAO_VALE[c.situacao] ?? "Não encontramos este convite. Confira se o link veio inteiro."}>
        <Link href="/" className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto font-semibold">
          Ir para o site
        </Link>
      </CaixaAuth>
    );

  if (c.situacao === "seu" || u?.eEditor)
    return (
      <CaixaAuth titulo="Você já é editor" icone="check" subtitulo={c.situacao === "seu" ? "Seu convite foi aceito. É só abrir o painel." : "Sua conta já edita o site. O convite continua valendo para outra pessoa."}>
        <Link href="/painel" className={`${botaoForm} flex w-full items-center justify-center`}>
          Abrir o painel
        </Link>
      </CaixaAuth>
    );

  const voltar = encodeURIComponent(`/convite/${token}`);
  return (
    <CaixaAuth titulo={`Olá, ${c.nome?.split(" ")[0] ?? ""}!`} icone="envelope" subtitulo="Você foi convidado(a) para ser editor(a) do site da IEQ Tulipas.">
      <ul className="space-y-2 rounded-2xl bg-suave p-4 text-sm">
        <li>Publicar cultos, eventos e pregações</li>
        <li>Subir playlists e fotos</li>
        <li>Escrever notícias e mudar os textos do site</li>
      </ul>
      {sp.erro && (
        <div className="mt-4">
          <Aviso tipo="erro">Não deu para aceitar agora. Tente de novo.</Aviso>
        </div>
      )}
      {u ? (
        <form action={aceitarConvite} className="mt-5">
          <input type="hidden" name="token" value={token} />
          <button className={`${botaoForm} w-full`}>Aceitar e abrir o painel</button>
          <p className="mt-3 text-center text-sm text-apagado">
            Você está na conta {u.email ?? u.perfil?.nome ?? ""}. O acesso de editor fica nela.
          </p>
        </form>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="text-center text-sm text-apagado">Para aceitar, entre na sua conta do site ou crie uma. Depois você volta para cá.</p>
          <Link href={`/entrar?voltar=${voltar}`} className={`${botaoForm} flex w-full items-center justify-center`}>
            Já tenho conta
          </Link>
          <Link href={`/cadastro?voltar=${voltar}`} className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto font-semibold">
            Criar minha conta
          </Link>
        </div>
      )}
    </CaixaAuth>
  );
}

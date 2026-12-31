import type { Metadata } from "next";
import Link from "@/components/link";
import { Aviso } from "@/components/aviso";
import { ReceberNoCelular } from "@/components/avisos-escala";
import { CaixaAuth } from "@/components/caixa-auth";
import { botaoForm } from "@/components/ui";
import { entrarNoGrupo } from "@/lib/acoes/convites";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Convite do grupo", robots: { index: false, follow: false }, referrer: "no-referrer" };

const segundo = "flex min-h-12 w-full items-center justify-center rounded-full border-2 border-texto font-semibold";

/** Link que o líder manda no WhatsApp: a pessoa entra no grupo e o nome dela aparece para quem monta a escala. */
export default async function ConviteDoGrupo({ params, searchParams }: PageProps<"/convite/grupo/[token]">) {
  const [{ token }, sp, u] = await Promise.all([params, searchParams, usuarioAtual()]);
  const db = await criarClienteServidor();
  const { data } = /^[0-9a-f]{64}$/.test(token) ? await db.rpc("ver_convite_grupo", { p_token: token }) : { data: null };
  const c = data?.[0];

  if (!c)
    return (
      <CaixaAuth titulo="Convite" icone="envelope" subtitulo="Este convite não vale mais. Peça um novo ao líder do grupo.">
        <Link href="/" className={segundo}>
          Ir para o site
        </Link>
      </CaixaAuth>
    );
  if (c.ja_esta)
    return (
      <CaixaAuth titulo="Você está no grupo" icone="check" subtitulo={`${c.grupo}: quando você for escalado(a), o aviso chega aqui no site.`}>
        {u?.eTelao && (
          <Link href="/painel/telao" className={`${botaoForm} mb-3 flex w-full items-center justify-center`}>
            Abrir as artes e o telão do culto
          </Link>
        )}
        <Link href="/perfil/escalas" className={`${botaoForm} flex w-full items-center justify-center`}>
          Ver minhas escalas
        </Link>
        <ReceberNoCelular />
      </CaixaAuth>
    );
  const voltar = encodeURIComponent(`/convite/grupo/${token}`);
  return (
    <CaixaAuth titulo={c.grupo} icone="envelope" subtitulo="Você foi convidado(a) para este grupo da IEQ Tulipas.">
      <p className="rounded-2xl bg-suave p-4 text-sm">Ao entrar, o seu nome aparece para os líderes e integrantes do grupo. O líder pode colocar você na escala, e você recebe o aviso.</p>
      {sp.erro && (
        <div className="mt-4">
          <Aviso tipo="erro">Não deu para entrar agora. Tente de novo.</Aviso>
        </div>
      )}
      {u ? (
        <form action={entrarNoGrupo} className="mt-5">
          <input type="hidden" name="token" value={token} />
          <button className={`${botaoForm} w-full`}>Entrar no grupo</button>
          <p className="mt-3 text-center text-sm text-apagado">Você está na conta {u.email ?? u.perfil?.nome ?? ""}.</p>
        </form>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="text-center text-sm text-apagado">Entre na sua conta ou crie uma. Depois você volta para cá.</p>
          <Link href={`/entrar?voltar=${voltar}`} className={`${botaoForm} flex w-full items-center justify-center`}>
            Já tenho conta
          </Link>
          <Link href={`/cadastro?voltar=${voltar}`} className={segundo}>
            Criar minha conta
          </Link>
        </div>
      )}
    </CaixaAuth>
  );
}

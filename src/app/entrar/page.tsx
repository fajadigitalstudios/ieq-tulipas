import type { Metadata } from "next";
import Link from "@/components/link";
import { entrarComSenha } from "@/lib/acoes/conta";
import { BotaoGoogle } from "@/components/botao-google";
import { CaixaAuth, Separador } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";
import { CampoSenha } from "@/components/campo-senha";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

const erros: Record<string, string> = {
  credenciais: "E-mail ou senha incorretos.",
  google: "Não foi possível entrar com o Google agora.",
  link: "Esse link já foi usado ou venceu. Se você estava confirmando sua conta, ela pode já estar confirmada: tente entrar com e-mail e senha aqui embaixo.",
};

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const voltar = typeof sp.voltar === "string" ? sp.voltar : "/";
  const erro = typeof sp.erro === "string" ? erros[sp.erro] : null;

  return (
    <CaixaAuth
      titulo="Que bom te ver!"
      subtitulo="Entre para salvar seus estudos, devocionais e pedidos de oração."
      rodape={
        <div className="text-center">
          <p className="font-semibold">Ainda não tem conta?</p>
          <p className="mt-1 text-sm text-apagado">É grátis e leva menos de um minuto.</p>
          <Link href={voltar === "/" ? "/cadastro" : `/cadastro?voltar=${encodeURIComponent(voltar)}`} className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-amarelo font-semibold text-zinc-900 hover:brightness-95">
            Criar minha conta
          </Link>
        </div>
      }
    >
      {erro && (
        <div className="mb-4">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}
      <BotaoGoogle voltar={voltar} />

      <Separador />

      <form action={entrarComSenha} className="space-y-4">
        <input type="hidden" name="voltar" value={voltar} />
        <label className="block text-sm font-semibold">
          E-mail
          <input name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required placeholder="seuemail@exemplo.com" className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          <span className="flex items-center justify-between">
            Senha
            <Link href="/esqueci-senha" className="font-normal text-apagado underline underline-offset-4">
              Esqueci a senha
            </Link>
          </span>
          <CampoSenha className={campo} autoComplete="current-password" />
        </label>
        <button className={`${botaoForm} w-full`}>Entrar</button>
      </form>
    </CaixaAuth>
  );
}

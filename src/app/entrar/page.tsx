import type { Metadata } from "next";
import Link from "next/link";
import { entrarComSenha } from "@/lib/acoes/conta";
import { BotaoGoogle } from "@/components/botao-google";
import { CaixaAuth } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";
import { CampoSenha } from "@/components/campo-senha";

export const metadata: Metadata = { title: "Entrar" };

const erros: Record<string, string> = {
  credenciais: "E-mail ou senha incorretos.",
  google: "Não foi possível entrar com o Google agora.",
  link: "Esse link já foi usado ou venceu. Se você estava confirmando sua conta, ela pode já estar confirmada: tente entrar com e-mail e senha aqui embaixo.",
};

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const voltar = typeof sp.voltar === "string" ? sp.voltar : "/perfil";
  const erro = typeof sp.erro === "string" ? erros[sp.erro] : null;

  return (
    <CaixaAuth titulo="Entrar">
      {erro && <div className="mb-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      <BotaoGoogle voltar={voltar} />

      <div className="my-6 flex items-center gap-3 text-sm text-apagado">
        <span className="h-px flex-1 bg-linha" /> ou com e-mail <span className="h-px flex-1 bg-linha" />
      </div>

      <form action={entrarComSenha} className="space-y-3">
        <input type="hidden" name="voltar" value={voltar} />
        <label className="block text-sm font-semibold">
          E-mail
          <input name="email" type="email" autoComplete="email" required className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          Senha
          <CampoSenha className={campo} autoComplete="current-password" />
        </label>
        <button className={`${botaoForm} w-full`}>Entrar</button>
      </form>
      <div className="mt-5 flex justify-between text-sm">
        <Link href="/esqueci-senha" className="underline underline-offset-4">Esqueci minha senha</Link>
        <Link href="/cadastro" className="font-semibold underline underline-offset-4">Criar conta</Link>
      </div>
    </CaixaAuth>
  );
}

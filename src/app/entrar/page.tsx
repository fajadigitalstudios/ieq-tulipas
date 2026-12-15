import type { Metadata } from "next";
import Link from "next/link";
import { entrarComGoogle, entrarComSenha } from "@/lib/acoes/conta";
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
      <form action={entrarComGoogle}>
        <input type="hidden" name="voltar" value={voltar} />
        <button className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border-2 border-texto font-semibold hover:bg-suave">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
            <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
          </svg>
          Continuar com Google
        </button>
      </form>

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

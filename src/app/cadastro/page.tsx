import type { Metadata } from "next";
import Link from "next/link";
import { cadastrar } from "@/lib/acoes/conta";
import { CaixaAuth } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";
import { CampoSenha } from "@/components/campo-senha";
import { BotaoGoogle } from "@/components/botao-google";

export const metadata: Metadata = { title: "Criar conta" };

const erros: Record<string, string> = {
  senha: "A senha precisa ter pelo menos 8 caracteres.",
  existe: "Já existe uma conta com esse e-mail. Tente entrar.",
  espera: "Já existe um cadastro recente com esse e-mail. Se você já tem conta, use Entrar (link abaixo). Se ainda não confirmou, veja a caixa de entrada e o spam.",
  geral: "Não foi possível criar a conta agora.",
};

export default async function Cadastro({ searchParams }: PageProps<"/cadastro">) {
  const sp = await searchParams;
  if (sp.ok) {
    return (
      <CaixaAuth titulo="Confira seu e-mail">
        <p className="text-center text-apagado">Enviamos um link para confirmar sua conta. Depois de clicar, é só entrar.</p>
      </CaixaAuth>
    );
  }
  const erro = typeof sp.erro === "string" ? erros[sp.erro] : null;
  return (
    <CaixaAuth titulo="Criar conta">
      {erro && <div className="mb-4"><Aviso tipo="erro">{erro}</Aviso></div>}
      <BotaoGoogle />
      <p className="mt-2 text-center text-sm text-apagado">Mais rápido: cria a conta com um clique, sem senha.</p>

      <div className="my-6 flex items-center gap-3 text-sm text-apagado">
        <span className="h-px flex-1 bg-linha" /> ou com e-mail <span className="h-px flex-1 bg-linha" />
      </div>

      <form action={cadastrar} className="space-y-3">
        <label className="block text-sm font-semibold">
          Nome
          <input name="nome" autoComplete="name" required maxLength={120} className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          E-mail
          <input name="email" type="email" autoComplete="email" required className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          Senha (mínimo 8 caracteres)
          <CampoSenha className={campo} autoComplete="new-password" minLength={8} />
        </label>
        <button className={`${botaoForm} w-full`}>Criar conta</button>
      </form>
      <p className="mt-5 text-center text-sm">
        Já tem conta? <Link href="/entrar" className="font-semibold underline underline-offset-4">Entrar</Link>
      </p>
    </CaixaAuth>
  );
}

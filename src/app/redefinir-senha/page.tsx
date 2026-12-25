import type { Metadata } from "next";
import { redefinirSenha } from "@/lib/acoes/conta";
import { CaixaAuth } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";
import { CampoSenha } from "@/components/campo-senha";

export const metadata: Metadata = { title: "Nova senha", robots: { index: false } };

export default async function RedefinirSenha({ searchParams }: PageProps<"/redefinir-senha">) {
  const sp = await searchParams;
  return (
    <CaixaAuth titulo="Nova senha" icone="cadeado" subtitulo="Escolha uma senha nova para sua conta.">
      {sp.erro && (
        <div className="mb-4">
          <Aviso tipo="erro">{sp.erro === "senha" ? "Use pelo menos 8 caracteres." : "Abra de novo o link do e-mail e tente outra vez."}</Aviso>
        </div>
      )}
      <form action={redefinirSenha} className="space-y-4">
        <label className="block text-sm font-semibold">
          Nova senha
          <CampoSenha className={campo} autoComplete="new-password" minLength={8} />
          <span className="mt-1 block text-xs font-normal text-apagado">Pelo menos 8 letras ou números.</span>
        </label>
        <button className={`${botaoForm} w-full`}>Salvar senha</button>
      </form>
    </CaixaAuth>
  );
}

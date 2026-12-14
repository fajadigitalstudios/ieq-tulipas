import type { Metadata } from "next";
import { esqueciSenha } from "@/lib/acoes/conta";
import { CaixaAuth } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";

export const metadata: Metadata = { title: "Recuperar senha" };

export default async function EsqueciSenha({ searchParams }: PageProps<"/esqueci-senha">) {
  const sp = await searchParams;
  return (
    <CaixaAuth titulo="Recuperar senha">
      {sp.ok ? (
        <Aviso tipo="ok">Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha.</Aviso>
      ) : (
        <form action={esqueciSenha} className="space-y-3">
          <label className="block text-sm font-semibold">
            E-mail da conta
            <input name="email" type="email" autoComplete="email" required className={`${campo} mt-1`} />
          </label>
          <button className={`${botaoForm} w-full`}>Enviar link</button>
        </form>
      )}
    </CaixaAuth>
  );
}

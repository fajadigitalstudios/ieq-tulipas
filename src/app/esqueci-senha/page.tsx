import type { Metadata } from "next";
import Link from "@/components/link";
import { esqueciSenha } from "@/lib/acoes/conta";
import { CaixaAuth } from "@/components/caixa-auth";
import { Icone } from "@/components/icone";
import { botaoForm, campo } from "@/components/ui";

export const metadata: Metadata = { title: "Recuperar senha", robots: { index: false } };

export default async function EsqueciSenha({ searchParams }: PageProps<"/esqueci-senha">) {
  const sp = await searchParams;
  const voltarEntrar = (
    <Link href="/entrar" className="block text-center font-semibold underline underline-offset-4">
      ← Voltar para Entrar
    </Link>
  );
  if (sp.ok) {
    return (
      <CaixaAuth titulo="Veja seu e-mail" icone="envelope" subtitulo="Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha." rodape={voltarEntrar}>
        <ul className="space-y-2 rounded-2xl bg-suave p-4 text-sm">
          <li className="flex gap-2"><Icone nome="lupa" className="mt-0.5 h-4 w-4" /> Não chegou? Olhe também no spam ou em “Promoções”.</li>
          <li className="flex gap-2"><Icone nome="cadeado" className="mt-0.5 h-4 w-4" /> O link vale por pouco tempo. Use o mais recente.</li>
          <li className="flex gap-2"><Icone nome="lampada" className="mt-0.5 h-4 w-4" /> Entrou com o Google antes? Use “Continuar com Google”, sem senha.</li>
        </ul>
      </CaixaAuth>
    );
  }
  return (
    <CaixaAuth titulo="Esqueceu a senha?" icone="chave" subtitulo="Sem problema. Digite seu e-mail e mandamos um link para criar outra." rodape={voltarEntrar}>
      <form action={esqueciSenha} className="space-y-4">
        <label className="block text-sm font-semibold">
          E-mail da conta
          <input name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required placeholder="seuemail@exemplo.com" className={`${campo} mt-1`} />
        </label>
        <button className={`${botaoForm} w-full`}>Enviar link</button>
      </form>
    </CaixaAuth>
  );
}

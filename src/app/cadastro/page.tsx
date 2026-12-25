import type { Metadata } from "next";
import Link from "@/components/link";
import { NOME_COMPLETO } from "@/lib/nome";
import { caminhoInterno } from "@/lib/destino-login";
import { cadastrar } from "@/lib/acoes/conta";
import { CaixaAuth, Separador } from "@/components/caixa-auth";
import { Aviso } from "@/components/aviso";
import { botaoForm, campo } from "@/components/ui";
import { CampoSenha } from "@/components/campo-senha";
import { Icone, type NomeIcone } from "@/components/icone";
import { BotaoGoogle } from "@/components/botao-google";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };

const erros: Record<string, string> = {
  nome: "Escreva o seu nome completo: nome e sobrenome.",
  senha: "A senha precisa ter pelo menos 8 caracteres.",
  existe: "Já existe uma conta com esse e-mail. Tente entrar.",
  espera: "O envio de e-mails está cheio agora ou você acabou de se cadastrar. Use o botão do Google, que entra na hora, ou veja a caixa de entrada e o spam e tente de novo daqui a uma hora.",
  aceite: "Para criar a conta, marque que você leu e aceita os termos.",
  geral: "Não foi possível criar a conta agora. Tente pelo botão do Google.",
};

const vantagens: [NomeIcone, string][] = [
  ["capelo", "Cursos com certificado"],
  ["livro", "Devocionais salvos"],
  ["pomba", "Seus pedidos de oração"],
  ["calendario", "Inscrição em eventos"],
];

export default async function Cadastro({ searchParams }: PageProps<"/cadastro">) {
  const sp = await searchParams;
  const voltar = caminhoInterno(sp.voltar);
  if (sp.ok) {
    return (
      <CaixaAuth titulo="Confira seu e-mail" icone="envelope" subtitulo="Enviamos um link para confirmar sua conta. Depois de tocar nele, é só entrar.">
        <ul className="space-y-2 rounded-2xl bg-suave p-4 text-sm">
          <li className="flex gap-2"><Icone nome="caixa" className="mt-0.5 h-4 w-4" /> Procure um e-mail da IEQ Tulipas na caixa de entrada.</li>
          <li className="flex gap-2"><Icone nome="lupa" className="mt-0.5 h-4 w-4" /> Não chegou? Olhe também no spam ou em “Promoções”.</li>
          <li className="flex gap-2"><Icone nome="ampulheta" className="mt-0.5 h-4 w-4" /> Pode levar alguns minutos.</li>
        </ul>
        <Link href="/entrar" className={`${botaoForm} mt-5 w-full`}>
          Já confirmei, quero entrar
        </Link>
      </CaixaAuth>
    );
  }
  const erro = typeof sp.erro === "string" ? erros[sp.erro] : null;
  return (
    <CaixaAuth
      titulo="Criar conta"
      subtitulo="É grátis. Com ela você guarda tudo o que faz no site."
      rodape={
        <div className="flex items-center justify-between gap-4">
          <p className="font-semibold">Já tem conta?</p>
          <Link href={voltar === "/" ? "/entrar" : `/entrar?voltar=${encodeURIComponent(voltar)}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-texto px-5 font-semibold hover:bg-texto hover:text-fundo">
            Entrar
          </Link>
        </div>
      }
    >
      <ul className="mb-6 grid grid-cols-2 gap-2">
        {vantagens.map(([icone, texto]) => (
          <li key={texto} className="flex items-center gap-2 rounded-xl bg-suave px-3 py-2 text-xs font-semibold leading-tight">
            <Icone nome={icone} className="h-5 w-5 text-amarelo-escuro" />
            {texto}
          </li>
        ))}
      </ul>

      {erro && (
        <div className="mb-4">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}
      <BotaoGoogle voltar={voltar} />
      <p className="mt-2 text-center text-sm text-apagado">Mais rápido: cria a conta com um toque, sem senha. Ao usar o Google, você aceita os{" "}
        <Link href="/termos" className="underline">termos</Link> e a <Link href="/privacidade" className="underline">política de privacidade</Link>.
      </p>

      <Separador />

      <form action={cadastrar} className="space-y-4">
        <label className="block text-sm font-semibold">
          Seu nome completo
          <input name="nome" autoComplete="name" autoCapitalize="words" required maxLength={120} pattern={NOME_COMPLETO} title="Escreva o nome e o sobrenome" placeholder="Nome e sobrenome" className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          E-mail
          <input name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required placeholder="seuemail@exemplo.com" className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          Crie uma senha
          <CampoSenha className={campo} autoComplete="new-password" minLength={8} />
          <span className="mt-1 block text-xs font-normal text-apagado">Pelo menos 8 letras ou números.</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="aceite" value="sim" required className="mt-0.5 h-6 w-6 shrink-0 accent-black" />
          <span>
            Li e aceito os <Link href="/termos" target="_blank" className="font-semibold underline">termos</Link> e a <Link href="/privacidade" target="_blank" className="font-semibold underline">política de privacidade</Link>, e autorizo guardar o que eu contar sobre a minha fé. Tenho 18 anos ou meu responsável autorizou.
          </span>
        </label>
        <button className={`${botaoForm} w-full`}>Criar minha conta</button>
      </form>
    </CaixaAuth>
  );
}

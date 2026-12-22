import { headers } from "next/headers";
import { Aviso } from "@/components/aviso";
import { entrarComGoogle } from "@/lib/acoes/conta";

/** Botão "Continuar com Google" (entra ou cria a conta na hora). */
export async function BotaoGoogle({ voltar = "/perfil" }: { voltar?: string }) {
  // O Google recusa o login dentro do navegador do Instagram e do Facebook
  if (/Instagram|FBAN|FBAV/.test((await headers()).get("user-agent") ?? ""))
    return (
      <Aviso tipo="info">
        Você abriu o site dentro do Instagram, e o Google não deixa entrar por aqui. Toque nos três pontinhos no alto da tela e escolha <strong>abrir no navegador</strong>. Se preferir, continue com o e-mail aqui embaixo.
      </Aviso>
    );
  return (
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
  );
}

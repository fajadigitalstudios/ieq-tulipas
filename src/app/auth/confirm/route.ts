import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { destinoDepoisDeEntrar } from "@/lib/destino-login";

/** Links de e-mail: confirmar conta e recuperar senha. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");
  // confirmar a conta: volta ao início com o aviso; recuperar senha: vai direto para a tela da senha
  const destino = type === "recovery" ? (next?.startsWith("/") && !next.startsWith("//") ? next : "/perfil") : destinoDepoisDeEntrar(next);

  if (tokenHash && type) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${destino}`);
  }

  // Fluxo PKCE (code) também é aceito
  const code = searchParams.get("code");
  if (code) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${destino}`);
  }

  return NextResponse.redirect(`${origin}/entrar?erro=link`);
}

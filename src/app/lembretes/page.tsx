import type { Metadata } from "next";
import { Lembretes } from "@/components/lembretes";
import { Container, TopoPagina } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { SEM_LEMBRETES } from "@/lib/lembretes";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Lembretes do devocional e dos cultos", description: "Escolha o que você quer lembrar: o devocional do dia, os cultos da IEQ Tulipas e as suas escalas. Vai para a agenda ou para a tela do seu celular." };

export default async function PaginaLembretes() {
  const u = await usuarioAtual();
  const db = u ? await criarClienteServidor() : null;
  const [salvo, chave] = await Promise.all([
    db?.from("lembretes").select("devocional, devocional_hora, cultos, cultos_minutos, escalas, token").maybeSingle(),
    db?.from("chave_avisos").select("publica").maybeSingle(),
  ]);
  const { token = null, ...l } = salvo?.data ?? { ...SEM_LEMBRETES, token: null };
  return (
    <>
      <TopoPagina estreito cor="amarelo" titulo="Lembretes" resumo="Ligue só o que você quiser. Nada chega sem você pedir." icone="sino" />
      <Container className="max-w-3xl py-8">
        <Lembretes logado={!!u} inicial={{ ...l, devocional_hora: l.devocional_hora.slice(0, 5) }} token={token} chave={chave?.data?.publica ?? null} />
      </Container>
    </>
  );
}

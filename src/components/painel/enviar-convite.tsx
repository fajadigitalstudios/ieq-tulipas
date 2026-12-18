import { EnviarLink } from "@/components/painel/enviar-link";

/** O super admin manda o link do convite pelo WhatsApp ou copia. */
export function EnviarConvite({ nome, url }: { nome: string; url: string }) {
  return <EnviarLink url={url} texto={`Olá, ${nome.split(" ")[0]}! Você foi convidado(a) para ser editor(a) do site da IEQ Tulipas. Abra o link, entre na sua conta e aceite. Ele vale por 7 dias e só para você:`} />;
}

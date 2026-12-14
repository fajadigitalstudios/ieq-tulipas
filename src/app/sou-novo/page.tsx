import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Botao } from "@/components/ui";
import { configuracao, linkWhatsapp, type ConfigIgreja } from "@/lib/dados";

export const metadata: Metadata = { title: "Sou novo aqui" };

export default async function SouNovo() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  const whats = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  return (
    <PaginaCms slug="sou-novo">
      <div className="mt-8 flex flex-wrap gap-3">
        <Botao href="/#visita">Ver horários e endereço</Botao>
        {whats && (
          <Botao href={whats} externo variante="contorno">
            Falar no WhatsApp
          </Botao>
        )}
        {cfg?.grupo_boas_vindas_url && (
          <Botao href={cfg.grupo_boas_vindas_url} externo variante="contorno">
            Grupo de boas-vindas
          </Botao>
        )}
        <Botao href="/estudar/faculdade/primeiros-passos" variante="contorno">
          Curso Primeiros passos
        </Botao>
      </div>
    </PaginaCms>
  );
}

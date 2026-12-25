import type { Metadata } from "next";
import { configuracao, type ConfigPix } from "@/lib/dados";
import { Container, EmConstrucao, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Dízimos e ofertas", description: "Dízimos e ofertas para a obra da Igreja do Evangelho Quadrangular Tulipas, em Jundiaí." };

export default async function Contribua() {
  const { valor: pix } = await configuracao<ConfigPix>("pix");
  const ativo = pix?.ativo && pix.chave;

  return (
    <>
      <TopoPagina cor="amarelo" icone="coracao" titulo="Contribua" resumo="Sua generosidade sustenta a obra, as missões e o cuidado com as pessoas." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="max-w-2xl py-10">
        {ativo ? (
          <div className="rounded-[2.25rem] rounded-br-lg bg-suave p-6 sm:p-8">
            <p className="text-sm font-semibold text-apagado">Pix</p>
            <p className="mt-1 font-titulo text-4xl tracking-wide">{pix.recebedor}</p>
            <p className="mt-4 text-sm text-apagado">Chave</p>
            <p className="select-all break-all rounded-xl bg-fundo p-3 font-mono">{pix.chave}</p>
            {pix.copia_e_cola && (
              <>
                <p className="mt-4 text-sm text-apagado">Pix copia e cola</p>
                <p className="select-all break-all rounded-xl bg-fundo p-3 font-mono text-xs">{pix.copia_e_cola}</p>
              </>
            )}
            <p className="mt-4 text-sm text-apagado">Confira o nome do recebedor no seu banco antes de confirmar.</p>
          </div>
        ) : (
          <EmConstrucao titulo="Pix em validação" texto="Os dados oficiais de contribuição serão publicados depois que a igreja confirmar o recebedor e a chave." />
        )}
      </Container>
    </>
  );
}

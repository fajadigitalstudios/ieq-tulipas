import type { Metadata } from "next";
import { Fragment } from "react";
import { configuracao, type ConfigPix } from "@/lib/dados";
import { CopiarPix } from "@/components/copiar-pix";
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
            <h2 className="font-titulo text-4xl leading-none tracking-wide">Contribua pelo Pix</h2>
            {pix.recebedor && <p className="notranslate mt-3 font-semibold" translate="no">{pix.recebedor}</p>}
            <p className="mt-5 text-sm font-semibold text-apagado">{pix.chave!.includes("@") ? "Chave Pix (e-mail)" : "Chave Pix"}</p>
            <p className="notranslate mt-1 select-all rounded-xl bg-fundo p-4 text-xl font-bold [overflow-wrap:anywhere]" translate="no">
              {pix.chave!.split(/(?=@)/).map((parte, i) => <Fragment key={i}>{i > 0 && <wbr />}{parte}</Fragment>)}
            </p>
            <CopiarPix chave={pix.chave!} />
            <ol className="mt-6 list-decimal space-y-1 pl-5">
              <li>Toque em copiar a chave.</li>
              <li>Abra o aplicativo do seu banco e entre em Pix.</li>
              <li>Cole a chave, escolha o valor e confira o nome de quem recebe antes de confirmar.</li>
            </ol>
            {pix.copia_e_cola && (
              <>
                <p className="mt-4 text-sm text-apagado">Pix copia e cola</p>
                <p className="select-all break-all rounded-xl bg-fundo p-3 font-mono text-xs">{pix.copia_e_cola}</p>
              </>
            )}
          </div>
        ) : (
          <EmConstrucao titulo="Pix em validação" texto="Os dados oficiais de contribuição serão publicados depois que a igreja confirmar o recebedor e a chave." />
        )}
      </Container>
    </>
  );
}

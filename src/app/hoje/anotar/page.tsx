import type { Metadata } from "next";
import { AnotarPregacao } from "@/components/anotar-pregacao";
import { Botao, Container, TopoPagina } from "@/components/ui";
import { usuarioAtual } from "@/lib/auth";
import { dataLonga } from "@/lib/tempo";

export const metadata: Metadata = { title: "Anotar a pregação", description: "Anote a mensagem do culto da IEQ Tulipas e guarde no seu perfil." };

export default async function Anotar() {
  const u = await usuarioAtual();
  return (
    <>
      <TopoPagina estreito cor="amarelo" icone="lapis" titulo="Anotar a pregação" resumo="Escreva o que Deus falar com você no culto." voltar={{ href: "/hoje", rotulo: "Culto de hoje" }} />
      <Container className="max-w-3xl py-6 sm:py-10">
        {u ? (
          <AnotarPregacao titulo={`Culto de ${dataLonga(new Date().toISOString())}`} />
        ) : (
          <div className="rounded-3xl rounded-br-lg bg-suave p-5">
            <p>Entre na sua conta para guardar as anotações no seu perfil.</p>
            <Botao href="/entrar?voltar=/hoje/anotar" className="mt-4 w-full">Entrar</Botao>
          </div>
        )}
      </Container>
    </>
  );
}

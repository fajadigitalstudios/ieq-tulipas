import type { Metadata } from "next";
import { Cartao, Grade, Secao, TopoPagina } from "@/components/ui";
import { igreja } from "@/config/igreja";

export const metadata: Metadata = { title: "Igreja" };

export default function Igreja() {
  return (
    <>
      <TopoPagina titulo="A Igreja" resumo={`Conheça quem somos, no que cremos e como pertencer à ${igreja.sigla}.`} />
      <Secao>
        <Grade>
          <Cartao href="/igreja/pastores" rotulo="Liderança" titulo="Nossos pastores" texto="Quem cuida da nossa família." />
          <Cartao href="/igreja/historia" rotulo="5 níveis" titulo="Nossa história" texto="Do bairro ao mundo." />
          <Cartao href="/igreja/doutrina" rotulo="Fé" titulo="O que cremos" texto="O Evangelho Quadrangular." />
          <Cartao href="/igreja/grupos" rotulo="Pertencer" titulo="Grupos e ministérios" texto="Mulheres, casais, jovens, dança, missões." />
          <Cartao href="/agenda" rotulo="Agenda" titulo="Cultos e eventos" texto="Horários e programação." />
          <Cartao href="/igreja/contribua" rotulo="Generosidade" titulo="Contribua" texto="Dízimos e ofertas." />
          <Cartao href="/testemunhos" rotulo="Vidas" titulo="Testemunhos" texto="O que Deus tem feito." />
          <Cartao href="/contato" rotulo="Fale com a gente" titulo="Contato" texto="Endereço, WhatsApp e redes." />
        </Grade>
      </Secao>
    </>
  );
}

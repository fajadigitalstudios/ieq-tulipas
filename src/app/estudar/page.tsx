import type { Metadata } from "next";
import { Cartao, Grade, Secao, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Estudar" };

export default function Estudar() {
  return (
    <>
      <TopoPagina titulo="Estudar" resumo="Cresça na Palavra no seu ritmo: cursos, Bíblia, planos de leitura e muito mais." />
      <Secao>
        <Grade>
          <Cartao href="/estudar/faculdade" rotulo="Cursos" titulo="Faculdade IEQ Tulipas" texto="Trilhas para novos membros, grupos, temas bíblicos e comunidade." />
          <Cartao href="/estudar/biblia" rotulo="Leitura" titulo="Bíblia" texto="Versões em português, favoritos e anotações." />
          <Cartao href="/estudar/planos" rotulo="Hábito" titulo="Planos de leitura" texto="Um pouco por dia, com progresso salvo." />
          <Cartao href="/estudar/meus-documentos" rotulo="Particular" titulo="Devocionais e esboços" texto="Seus textos, só você vê." />
          <Cartao href="/estudar/jogos" rotulo="Diversão" titulo="Jogos bíblicos" texto="Quiz, memória e game show para grupos." />
          <Cartao href="/kids" rotulo="Crianças" titulo="Área Kids" texto="Histórias, músicas e jogos." />
        </Grade>
      </Secao>
    </>
  );
}

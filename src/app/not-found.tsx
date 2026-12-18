import { Botao, Container, Titulo } from "@/components/ui";

export default function NaoEncontrado() {
  return (
    <Container className="py-24 text-center">
      <Titulo>Página não encontrada</Titulo>
      <p className="mt-3 text-apagado">O endereço pode ter mudado. Volte ao início ou avise a gente no botão aqui embaixo.</p>
      <div className="mt-6">
        <Botao href="/">Ir para o início</Botao>
      </div>
    </Container>
  );
}

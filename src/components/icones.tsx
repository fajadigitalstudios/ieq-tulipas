import { Icone } from "@/components/icone";

/* Atalhos para os ícones mais usados. Todos vêm do mesmo jogo (components/icones-desenho.ts). */
type P = { className?: string };
const base = "h-6 w-6";

export const IconeInicio = ({ className }: P) => <Icone nome="casa" className={className ?? base} />;
export const IconeIgreja = ({ className }: P) => <Icone nome="igreja" className={className ?? base} />;
export const IconeAssistir = ({ className }: P) => <Icone nome="tela" className={className ?? base} />;
export const IconeEstudar = ({ className }: P) => <Icone nome="biblia" className={className ?? base} />;
export const IconePerfil = ({ className }: P) => <Icone nome="usuario" className={className ?? base} />;
export const IconeMapa = ({ className }: P) => <Icone nome="pino" className={className ?? base} />;
export const IconeRelogio = ({ className }: P) => <Icone nome="relogio" className={className ?? base} />;
export const IconePlay = ({ className }: P) => <Icone nome="play" className={className ?? base} />;
export const IconePausa = ({ className }: P) => <Icone nome="pausa" className={className ?? base} />;
export const IconeFechar = ({ className }: P) => <Icone nome="fechar" className={className ?? base} />;
export const IconeSeta = ({ className }: P) => <Icone nome="seta" className={className ?? base} />;
export const IconeCompartilhar = ({ className }: P) => <Icone nome="compartilhar" className={className ?? base} />;

export const iconesNav = {
  inicio: IconeInicio,
  igreja: IconeIgreja,
  assistir: IconeAssistir,
  estudar: IconeEstudar,
  perfil: IconePerfil,
};

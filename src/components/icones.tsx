type P = { className?: string };
const base = "h-6 w-6";
const svg = (className: string | undefined, d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className ?? base} aria-hidden="true">
    {d}
  </svg>
);

export const IconeInicio = ({ className }: P) => svg(className, <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>);
export const IconeIgreja = ({ className }: P) => svg(className, <><path d="M12 2v5M9.5 4.5h5" /><path d="M5 21V11l7-4 7 4v10" /><path d="M10 21v-5h4v5" /></>);
export const IconeAssistir = ({ className }: P) => svg(className, <><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="m10 9 5 3-5 3z" /></>);
export const IconeEstudar = ({ className }: P) => svg(className, <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 21.5V5.5" /></>);
export const IconePerfil = ({ className }: P) => svg(className, <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>);
export const IconeMapa = ({ className }: P) => svg(className, <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>);
export const IconeRelogio = ({ className }: P) => svg(className, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const IconePlay = ({ className }: P) => svg(className, <path d="m8 5 11 7-11 7z" />);
export const IconePausa = ({ className }: P) => svg(className, <><path d="M8 5v14M16 5v14" /></>);
export const IconeFechar = ({ className }: P) => svg(className, <path d="M6 6l12 12M18 6 6 18" />);
export const IconeSeta = ({ className }: P) => svg(className, <path d="M5 12h14m-5-5 5 5-5 5" />);
export const IconeCompartilhar = ({ className }: P) => svg(className, <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" /></>);

export const iconesNav = {
  inicio: IconeInicio,
  igreja: IconeIgreja,
  assistir: IconeAssistir,
  estudar: IconeEstudar,
  perfil: IconePerfil,
};

import { BarraKids } from "@/components/kids/barra-kids";

export default function LayoutKids({ children }: LayoutProps<"/kids">) {
  return (
    <>
      <BarraKids />
      {children}
    </>
  );
}

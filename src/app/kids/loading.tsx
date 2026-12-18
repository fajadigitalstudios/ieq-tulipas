import { IconeKids } from "@/components/kids/icone-kids";

/** Aparece na hora do toque, enquanto a tela chega: a criança vê que funcionou. */
export default function CarregandoKids() {
  return (
    <div className="grid min-h-dvh place-items-center bg-linear-to-b from-azul to-roxo pb-32 text-white" role="status">
      <span className="text-center font-titulo text-3xl tracking-wide">
        <IconeKids nome="estrela" className="kids-balancar mx-auto mb-3 h-28 w-28" />
        Já vai!
      </span>
    </div>
  );
}

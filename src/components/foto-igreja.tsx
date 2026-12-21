import Image from "next/image";

/**
 * Foto real da igreja na página inicial.
 * Enquanto não houver foto, a prévia mostra o lugar reservado com o pedido do que fotografar; no site publicado não aparece nada.
 */
export function FotoIgreja({ foto, pedido, className = "" }: { foto: { src: string; alt: string } | null; pedido: string; className?: string }) {
  if (!foto && process.env.VERCEL_ENV === "production") return null;
  return (
    <div className={`relative overflow-hidden bg-suave ${className}`}>
      {foto ? (
        <Image src={foto.src} alt={foto.alt} fill sizes="100vw" className="object-cover" />
      ) : (
        <p className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl p-5 text-sm text-apagado">
          <span className="block max-w-sm">
            <strong className="text-texto">Lugar reservado para foto.</strong> {pedido}
          </span>
        </p>
      )}
    </div>
  );
}

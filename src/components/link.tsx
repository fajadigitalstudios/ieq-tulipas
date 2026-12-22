import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * Link do site. As páginas são montadas na hora, então o pré-carregamento do Next só gastava
 * internet (até 90 pedidos por página) sem adiantar nada. Quem precisar passa prefetch.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}

import type { MetadataRoute } from "next";
import { igreja } from "@/config/igreja";

/** Permite instalar o site como app no celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: igreja.nome,
    short_name: igreja.sigla,
    description: `App da ${igreja.sigla}`,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    lang: "pt-BR",
    icons: [{ src: "/marca/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}

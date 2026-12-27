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
    background_color: "#000000",
    theme_color: "#000000",
    lang: "pt-BR",
    icons: [
      { src: "/marca/icone-app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/marca/icone-app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // O Android corta em círculo: este tem mais folga nas bordas
      { src: "/marca/icone-app-mascara.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

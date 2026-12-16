import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Renderização dinâmica clássica: as páginas leem a sessão (cookies) do Supabase.
  cacheComponents: false,
  partialPrefetching: false,
  // Envio de fotos pelo painel (o bucket aceita até 10 MB)
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  // O FLAME virou o Grupo Missionário de Jovens.
  async redirects() {
    return [{ source: "/igreja/grupos/flame", destination: "/igreja/grupos/gm-jovens", permanent: false }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fuhzlyxgkxhhlwgumnad.supabase.co" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

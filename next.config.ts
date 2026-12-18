import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Renderização dinâmica clássica: as páginas leem a sessão (cookies) do Supabase.
  cacheComponents: false,
  partialPrefetching: false,
  // Envio de fotos pelo painel (o bucket aceita até 10 MB)
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  // O FLAME virou o Grupo Missionário de Jovens.
  async redirects() {
    return [
      // Grupos missionários ganharam trilha própria, separada dos ministérios
      { source: "/estudar/trilhas/ministerios/:slug(gm-[a-z]+|mulheres-gmm|casais)", destination: "/estudar/trilhas/grupos/:slug", permanent: false },
      { source: "/igreja/grupos/flame", destination: "/igreja/grupos/gm-jovens", permanent: false },
      // A Faculdade virou Trilhas: os endereços antigos continuam funcionando
      { source: "/estudar/faculdade", destination: "/estudar/trilhas", permanent: true },
      { source: "/estudar/faculdade/escola/:slug", destination: "/estudar/trilhas/ministerios/:slug", permanent: true },
      { source: "/estudar/faculdade/:caminho*", destination: "/estudar/trilhas/curso/:caminho*", permanent: true },
    ];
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
        loaders: ["./scripts/css-sem-camadas.cjs", "@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

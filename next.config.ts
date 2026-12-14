import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Renderização dinâmica clássica: as páginas leem a sessão (cookies) do Supabase.
  cacheComponents: false,
  partialPrefetching: false,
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

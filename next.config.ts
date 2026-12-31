import type { NextConfig } from "next";

// shortcut: a CSP trava moldura, base e formulários, mas não lista os scripts (tradutor e YouTube carregam outros); listar quando o Next usar nonce em tudo
const SEGURANCA = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' https://accounts.google.com https://fuhzlyxgkxhhlwgumnad.supabase.co" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)" }, // microfone: Karaokê
];

const nextConfig: NextConfig = {
  // O aplicativo compara com /versao para saber se está atualizado
  env: { NEXT_PUBLIC_VERSAO: process.env.VERCEL_GIT_COMMIT_SHA ?? "local" },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:caminho*", headers: SEGURANCA },
      // Fotos e logotipos da pasta public: o celular guarda por 1 dia e, na semana seguinte, mostra a guardada enquanto confere
      { source: "/:pasta(marca|pastor|fotos-dia|planos|playlists|kids)/:arquivo(.*\\.(?:png|jpg|jpeg|webp|svg|mp3|m4a))", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
  // Renderização dinâmica clássica: as páginas leem a sessão (cookies) do Supabase.
  cacheComponents: false,
  partialPrefetching: false,
  // Envio de fotos pelo painel (o bucket aceita até 10 MB)
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  // O FLAME virou o Grupo Missionário de Jovens.
  async redirects() {
    return [
      // A área de letras e cifras saiu do site: os links antigos caem nos louvores
      { source: "/:area(tocar|assistir/cifras)/:resto*", destination: "/assistir/louvores", permanent: false },
      // "Pergunta para o pastor" saiu do site: quem tinha o link cai no culto de hoje ou no painel
      { source: "/pergunta-ao-pastor", destination: "/hoje", permanent: false },
      { source: "/painel/perguntas", destination: "/painel", permanent: false },
      // Primeiros Passos, Escola da Palavra e Grupos viraram uma área só: Vida com Jesus
      { source: "/estudar/trilhas/:area(ministerios|grupos|vida-com-jesus)/casais", destination: "/estudar/trilhas/vida-com-jesus/familia", permanent: false },
      { source: "/estudar/trilhas/:area(ministerios|grupos)/:slug(gm-[a-z]+|mulheres-gmm)", destination: "/estudar/trilhas/vida-com-jesus/:slug", permanent: false },
      { source: "/estudar/trilhas/:area(primeiros-passos|escola-da-palavra|grupos)/:resto*", destination: "/estudar/trilhas/vida-com-jesus", permanent: false },
      { source: "/igreja/grupos/flame", destination: "/igreja/grupos/gm-jovens", permanent: false },
      // A Faculdade virou Trilhas: os endereços antigos continuam funcionando
      { source: "/estudar/faculdade", destination: "/estudar/trilhas", permanent: true },
      { source: "/estudar/faculdade/escola/:slug", destination: "/estudar/trilhas/ministerios/:slug", permanent: true },
      { source: "/estudar/faculdade/:caminho*", destination: "/estudar/trilhas/curso/:caminho*", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 512],
    remotePatterns: [
      { protocol: "https", hostname: "fuhzlyxgkxhhlwgumnad.supabase.co" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["./scripts/css-aparelho-antigo.cjs", "./scripts/css-sem-camadas.cjs", "@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

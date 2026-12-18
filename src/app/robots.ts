import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/dados";

export default function robots(): MetadataRoute.Robots {
  // Prévias da Vercel não devem aparecer no Google
  const producao = process.env.VERCEL_ENV === "production";
  return {
    rules: producao ? { userAgent: "*", allow: "/", disallow: ["/painel", "/convite", "/perfil", "/estudar/meus-documentos", "/auth"] } : { userAgent: "*", disallow: "/" },
    sitemap: producao ? `${siteUrl()}/sitemap.xml` : undefined,
  };
}

import { igreja } from "@/config/igreja";
import { configuracao, siteUrl, type ConfigIgreja } from "@/lib/dados";

/** Dados para o Google e as IAs. O "<" escapado impede que um texto do painel feche o script. */
export function DadosGoogle({ dados }: { dados: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...dados }).replace(/</g, "\\u003c") }} />;
}

/** Quem é a igreja: nomes, endereço, telefone e redes. */
export async function DadosDaIgreja() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  const url = siteUrl();
  return (
    <DadosGoogle
      dados={{
        "@graph": [
          {
            "@type": "Church",
            "@id": `${url}/#igreja`,
            name: igreja.nome,
            alternateName: igreja.outrosNomes,
            url,
            logo: `${url}/icon.png`,
            image: `${url}/opengraph-image.png`,
            slogan: igreja.slogan,
            ...(cfg?.endereco && { address: { "@type": "PostalAddress", streetAddress: cfg.endereco, addressLocality: "Jundiaí", addressRegion: "SP", postalCode: cfg.cep ?? undefined, addressCountry: "BR" } }),
            ...(cfg?.lat != null && cfg.lng != null && { geo: { "@type": "GeoCoordinates", latitude: cfg.lat, longitude: cfg.lng } }),
            hasMap: cfg?.mapa_url ?? undefined,
            telephone: cfg?.whatsapp ? `+${cfg.whatsapp}` : undefined,
            email: cfg?.email ?? undefined,
            sameAs: [cfg?.instagram, cfg?.youtube, cfg?.spotify].filter(Boolean),
          },
          { "@type": "WebSite", "@id": `${url}/#site`, url, name: igreja.sigla, alternateName: [igreja.nome, ...igreja.outrosNomes], inLanguage: "pt-BR", publisher: { "@id": `${url}/#igreja` } },
        ],
      }}
    />
  );
}

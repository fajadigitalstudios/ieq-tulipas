import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { igreja } from "@/config/igreja";
import { Cabecalho } from "@/components/cabecalho";
import { CampoBusca } from "@/components/campo-busca";
import { AvisoPrivacidade } from "@/components/aviso-privacidade";
import { MarcarUso } from "@/components/mais-usados";
import { CaminhoGoogle } from "@/components/caminho-google";
import { LerPagina } from "@/components/ler-pagina";
import { Rodape } from "@/components/rodape";
import { NavInferior } from "@/components/nav-inferior";
import { PlayerProvider } from "@/components/player";
import { CurtidasProvider } from "@/components/curtidas";
import { ForaDoKids } from "@/components/fora-do-kids";
import { siteUrl } from "@/lib/dados";
import { Tradutor } from "@/components/tradutor";
import { BoasVindas } from "@/components/boas-vindas";
import { AvisoEntrou } from "@/components/aviso-entrou";
import { ConviteAvisos } from "@/components/convite-avisos";
import { AtualizarSozinho } from "@/components/atualizar-app";
import { ContadorAcessos } from "@/components/contador-acessos";
import { SCRIPT_TEMA } from "@/lib/tema";
import { SCRIPT_APARELHO_ANTIGO } from "@/lib/aparelho-antigo";

// Sem preload: esperar por ela segurava a primeira tela em quase 1 s no celular lento; o texto abre na letra do aparelho e troca
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const bebas = Bebas_Neue({ variable: "--font-bebas", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${igreja.sigla} | Igreja do Evangelho Quadrangular em Jundiaí`, template: `%s · ${igreja.sigla}` },
  description: `Igreja evangélica no Jardim das Tulipas, em Jundiaí. Dias de culto e como chegar, devocional diário, planos de leitura da Bíblia, cursos grátis e jogos bíblicos.`,
  // "./" é a própria página: links com ?ramo= ou ?fbclid= contam como um endereço só
  alternates: { canonical: "./" },
  applicationName: igreja.sigla,
  openGraph: { siteName: igreja.sigla, locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning className={`${inter.variable} ${bebas.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_APARELHO_ANTIGO + SCRIPT_TEMA }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-texto focus:px-4 focus:py-2 focus:text-fundo">
          Pular para o conteúdo
        </a>
        <CurtidasProvider>
        <PlayerProvider>
          <ForaDoKids>
            <Cabecalho />
            <CampoBusca />
            <LerPagina />
          </ForaDoKids>
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <ForaDoKids>
            <Rodape />
          </ForaDoKids>
          <ForaDoKids>
            {/* À parte: a página aparece sem esperar por ela */}
            <Suspense fallback={null}><BoasVindas /></Suspense>
            <AvisoEntrou />
            <AvisoPrivacidade />
            <ConviteAvisos />
          </ForaDoKids>
          <NavInferior />
          <AtualizarSozinho />
          <Tradutor />
          <ContadorAcessos />
          {/* Central da Fajã: soma visitas e cliques, sem código no aparelho. Área Kids e páginas pessoais ficam de fora; em orações e testemunhos, os cliques também */}
          {process.env.VERCEL_ENV === "production" && (
            <script defer src="https://faja-central.fajadigital.workers.dev/c.js" data-fora="/painel,/convite,/kids,/perfil,/entrar,/cadastro,/certificado,/auth,/redefinir-senha,/esqueci-senha" data-sem-clique="/oracoes,/testemunhos,/contato,/me-converti" />
          )}
          <CaminhoGoogle url={siteUrl()} />
          <MarcarUso />
        </PlayerProvider>
        </CurtidasProvider>
      </body>
    </html>
  );
}

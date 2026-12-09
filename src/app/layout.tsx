import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ProvedorDados } from "@/lib/cliente/dados";

// Endereço público completo, incluindo a subpasta do GitHub Pages (ex.: https://fcc.github.io/concurso-presepios)
const urlBase = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const imagemOg = `${urlBase}/og-presepios.jpg`;

const titulo = "Concurso de Presépios 2026 | Jardim de Natal de Corumbá";
const descricao =
  "Conheça os presépios participantes e vote nos seus favoritos no Concurso de Presépios do Jardim de Natal 2026.";

export const metadata: Metadata = {
  metadataBase: new URL(urlBase),
  title: { default: titulo, template: "%s | Concurso de Presépios 2026" },
  description: descricao,
  applicationName: "Concurso de Presépios 2026",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Jardim de Natal de Corumbá",
    title: titulo,
    description: descricao,
    images: [{ url: imagemOg, width: 1200, height: 630, alt: "Concurso de Presépios 2026 — Jardim de Natal de Corumbá" }],
  },
  twitter: { card: "summary_large_image", title: titulo, description: descricao, images: [imagemOg] },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // totem: evita zoom acidental no tablet
  themeColor: "#fbf4ea",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full" data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col">
        <ProvedorDados>{children}</ProvedorDados>
      </body>
    </html>
  );
}

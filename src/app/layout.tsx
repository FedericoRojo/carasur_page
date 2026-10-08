import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";

import { siteConfig } from "@/config/site";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const SITE_TITLE = "Cara Sur Modular | Casas modulares";
const SITE_DESCRIPTION =
  "Casas modulares Cara Sur. Elegí tu línea, la superficie, las terminaciones y los extras, y cotizá tu vivienda al instante.";

export const metadata: Metadata = {
  // Resuelve las URLs relativas de Open Graph y las canónicas.
  metadataBase: new URL(siteConfig.url),
  title: { default: SITE_TITLE, template: "%s | Cara Sur Modular" },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: siteConfig.legalName,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Cara Sur - Casas modulares" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${montserrat.variable}`}>
      <head>
        {/* Fuente de íconos variable: next/font no soporta los ejes de Material Symbols. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body className="bg-background text-on-background font-body-md antialiased">
        {children}
      </body>
    </html>
  );
}

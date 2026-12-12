import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-config";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

// Serif de los títulos (estilo editorial de las referencias): romana y cursiva.
const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const DESCRIPTION =
  "Servicios de Presencia Digital de DHBR Digital: web profesional, redes, Google Maps y WhatsApp Business en pago único.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "DHBR Digital: Servicios de Presencia Digital",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  icons: {
    icon: "/assets/dhbr-isotipo.png",
    apple: "/assets/dhbr-isotipo.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "/",
    siteName: "DHBR Digital",
    title: "DHBR Digital: tu negocio en el mundo digital",
    description: DESCRIPTION,
    images: [{ url: "/assets/dhbr-logo.png", width: 705, height: 508, alt: "DHBR Digital" }],
  },
  twitter: {
    card: "summary",
    title: "DHBR Digital: Servicios de Presencia Digital",
    description: DESCRIPTION,
    images: ["/assets/dhbr-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}

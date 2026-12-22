import type { Metadata } from "next";
import { Lexend, Source_Sans_3 } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const siteUrl = "https://www.getllccostcalculator.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
  title: "Get LLC Cost Calculator — Free US LLC Filing Fees by State",
  description:
    "Free LLC cost calculator for all 50 US states and DC. Compare formation fees, annual filings, franchise taxes, and multi-year estimates with official government references.",
  applicationName: "Get LLC Cost Calculator",
  authors: [{ name: "Get LLC Cost Calculator" }],
  creator: "Get LLC Cost Calculator",
  publisher: "Get LLC Cost Calculator",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Get LLC Cost Calculator",
    title: "Get LLC Cost Calculator — Free US LLC Filing Fees by State",
    description:
      "Free LLC cost calculator for all 50 US states and DC. Formation fees, annual reports, and multi-year totals with official source links.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Get LLC Cost Calculator — Free US LLC filing fees by state",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/twitter-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "education",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lexend.variable} ${sourceSans.variable} bg-[#f8fafc] font-sans antialiased text-slate-950`}>
        <GoogleTagManager gtmId="GTM-P3D5VFP6" />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-P3D5VFP6"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <JsonLd />
        <Header />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

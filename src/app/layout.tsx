import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Young_Serif } from "next/font/google";
import { Suspense } from "react";
import { CheckoutDialog } from "@/components/CheckoutDialog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PixelScripts } from "@/components/PixelScripts";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-young-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  ...pageMetadata({ path: "/" }),
  // Meta domain verification. Metadata is rendered on the server, so it is in the HTML Meta's crawler reads
  // (it does not run JavaScript). Deliberately not behind the cookie-consent gate: it is not tracking.
  other: { "facebook-domain-verification": "bo2nzx5thapy61piglohcausgqhc0b" },
};

export const viewport: Viewport = {
  themeColor: "#0b1b3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${bricolage.variable} ${figtree.variable} ${youngSerif.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-orange px-5 py-3 font-semibold text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CheckoutDialog />
        <Suspense fallback={null}>
          <PixelScripts />
        </Suspense>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import NextTopLoader from "nextjs-toploader";
import { Providers } from "@/components/providers";
import { BRAND, SITE_URL } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Professional cleaning, waste management, fumigation, design, moving, errand and logistics services in Nigeria from Broomz Empire Limited.",
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "en_NG",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: "Reliable multi-service solutions that make life easier.",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#071B3B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <NextTopLoader
          color="var(--color-gold)"
          height={3}
          showSpinner={false}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-navy"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { ContactProvider } from "@/components/site/ContactWindow";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Opening } from "@/components/site/Opening";
import { SITE } from "@/content/site";
import { FIRST_PAINT } from "@/lib/settings";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { template: `%s | ${SITE.name}`, default: SITE.name },
  icons: "/assets/logo/logo-dark.png",
  robots: { index: false, follow: false },   // a prototype: keep it out of search engines until launch
  openGraph: { siteName: SITE.name },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "light" };

export default function Layout({ children }: { children: ReactNode }) {
  for (const f of ["poppins-400", "space-grotesk"]) preload(`/assets/fonts/${f}-latin.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <noscript><style>{".tab-panel[hidden]{display:block}.tab-panel h2.vh{all:revert}.tab-bar{display:none}"}</style></noscript>
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <ContactProvider>
          <Header />
          {children}
          <Footer />
        </ContactProvider>
        <Opening />
      </body>
    </html>
  );
}

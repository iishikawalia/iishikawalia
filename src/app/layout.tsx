import type { Metadata, Viewport } from "next";
import { SiteNav } from "@/components/SiteNav";
import { site } from "@/data/site";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s, ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e2e0da" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={fontVariables}>
      <head>
        <noscript>
          <style>{`.panel{grid-template-rows:1fr!important;visibility:visible!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
        <SiteNav />
        <main id="main" className="flex flex-1 flex-col">{children}</main>
        <footer className="gutter flex flex-wrap justify-between gap-x-8 gap-y-1 bg-ink py-5 text-meta text-ash">
          <p>{site.name}</p>
          <p>Computer Engineering, Thapar Institute of Engineering &amp; Technology</p>
        </footer>
      </body>
    </html>
  );
}

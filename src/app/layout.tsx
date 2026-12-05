// Technical interview exercise: see TASK.md.
// Check every tracking change in a real browser (DevTools console, Network tab, Pixel Helper extensions).
// Passing tests don't prove that a pixel fired.
import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono, Inter } from "next/font/google";
import { TrackingProvider } from "@/components/tracking/TrackingProvider";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { site } from "@/config/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
  // Bing Webmaster Tools ownership check. Google is verified by public/google90ff253e533bd744.html.
  verification: {
    other: { "msvalidate.01": "B27EF41E27BFBF4D3459EC0E156589A0" },
  },
};

export const viewport: Viewport = {
  themeColor: "#16231a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Lets Next.js switch smooth scrolling off while it changes pages, so each new page starts at the top at once.
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream-50 font-sans text-ink-900">
        <TrackingProvider />
        <a
          href="#main"
          data-track="skip_to_content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-cream-50 focus:px-4 focus:py-2 focus:text-ink-900"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}

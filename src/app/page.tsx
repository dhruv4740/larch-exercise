import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Promises } from "@/components/sections/Promises";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import { site } from "@/config/site";
import { homeFaqs } from "@/content/home";
import { faqPageSchema } from "@/lib/faq-schema";

export const metadata: Metadata = {
  title: { absolute: `${site.name} · ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
  // A page-level openGraph replaces the layout's, so repeat its fields and add the URL.
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "/" },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    description: site.description,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: site.url,
    publisher: { "@id": `${site.url}/#organization` },
  },
  faqPageSchema(homeFaqs),
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={structuredData} />
      <Hero
        kicker="Savings on autopilot"
        headline="Save the extra. Keep the cushion."
        subtext="Larch watches your checking account and moves what you don't need into savings, while always keeping the cushion you choose."
        action={<WaitlistButton trackId="hero_join_waitlist" />}
        note="No new bank. Pause anytime."
      />
      <HowItWorks />
      <Promises />
      <FaqSection items={homeFaqs} />
      <FinalCta />
    </>
  );
}

import { Benefits } from "@/components/sections/Benefits";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import type { LandingPage } from "@/lib/landing-pages";

/** Draws a landing page from its content file. */
export function LandingPageTemplate({ page }: { page: LandingPage }) {
  return (
    <>
      <Hero
        kicker={page.hero.kicker}
        headline={page.hero.headline}
        subtext={page.hero.subtext}
        note={page.hero.note}
        action={<WaitlistButton label={page.hero.ctaLabel} />}
      />
      <Benefits heading={page.benefits.heading} items={page.benefits.items} />
      {page.faqs.length > 0 ? <FaqSection items={page.faqs} /> : null}
      <FinalCta />
    </>
  );
}

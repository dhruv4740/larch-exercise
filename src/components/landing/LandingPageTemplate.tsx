import { GoalButton } from "@/components/goals/GoalButton";
import { Benefits } from "@/components/sections/Benefits";
import { Examples } from "@/components/sections/Examples";
import { FaqGroups } from "@/components/sections/FaqGroups";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCta } from "@/components/sections/FinalCta";
import { GoalSteps } from "@/components/sections/GoalSteps";
import { Hero } from "@/components/sections/Hero";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import type { LandingPage } from "@/lib/landing-pages";

/** Draws a landing page from its content file. */
export function LandingPageTemplate({ page }: { page: LandingPage }) {
  const goal = page.hero.cta === "goal";
  const action = (id: string, label: string) =>
    goal ? <GoalButton label={label} trackId={`${page.slug}_${id}_set_goal`} /> : <WaitlistButton label={label} trackId={`${page.slug}_${id}_join_waitlist`} />;
  return (
    <>
      <Hero
        kicker={page.hero.kicker}
        headline={page.hero.headline}
        subtext={page.hero.subtext}
        note={page.hero.note}
        action={action("hero", page.hero.ctaLabel)}
      />
      {page.facts && page.facts.length > 0 ? (
        <section data-section="key_facts" className="bg-cream-50">
          <div className="mx-auto max-w-3xl px-6 pt-20">
            <h2 className="kicker text-ink-600">Key facts</h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-900">
              {page.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {page.howItWorks ? <GoalSteps heading={page.howItWorks.heading} steps={page.howItWorks.steps} /> : null}
      <Benefits heading={page.benefits.heading} items={page.benefits.items} />
      {page.examples ? <Examples {...page.examples} /> : null}
      {page.faqGroups && page.faqGroups.length > 0 ? (
        <FaqGroups heading="Short answers." groups={page.faqGroups} />
      ) : null}
      {page.faqs.length > 0 ? <FaqSection items={page.faqs} /> : null}
      <FinalCta
        title={page.finalCtaTitle}
        action={action("final", goal ? page.hero.ctaLabel : "Join the waitlist")}
      />
    </>
  );
}

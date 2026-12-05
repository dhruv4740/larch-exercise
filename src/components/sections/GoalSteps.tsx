import { SectionHeading } from "@/components/sections/SectionHeading";

type GoalStepsProps = { heading: string; steps: { title: string; body: string }[] };

export function GoalSteps({ heading, steps }: GoalStepsProps) {
  return (
    <section id="how-it-works" className="scroll-mt-8 bg-cream-50">
      <div className="mx-auto max-w-6xl px-6 pt-24 md:pt-32">
        <SectionHeading kicker="How it works" title={heading} className="max-w-2xl" />
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-ink-900/15 pt-6">
              <span className="font-display text-5xl text-forest-600">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-xl font-medium text-ink-900">{step.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

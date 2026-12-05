import { SectionHeading } from "@/components/sections/SectionHeading";

const STEPS = [
  {
    title: "Connect your checking",
    body: "Link the bank account you already use. Larch moves money only between your own accounts.",
  },
  {
    title: "Pick your cushion",
    body: "Choose the balance you always want left in checking, like $1,500.",
  },
  {
    title: "Larch moves the extra",
    body: "Anything above your cushion goes to savings on the schedule you set. Pull it back whenever you like.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-8 bg-cream-50">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <SectionHeading kicker="How it works" title="Three steps, then it runs itself." className="max-w-2xl" />
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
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

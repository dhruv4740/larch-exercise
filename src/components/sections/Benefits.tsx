import { SectionHeading } from "@/components/sections/SectionHeading";

type BenefitsProps = {
  heading: string;
  items: { title: string; body: string }[];
};

/** A heading and a row of short reasons. Used by landing pages. */
export function Benefits({ heading, items }: BenefitsProps) {
  return (
    <section className="bg-cream-50">
      <div className="mx-auto max-w-6xl px-6 pb-12 pt-24 md:pb-16 md:pt-32">
        <SectionHeading kicker="Why it works" title={heading} className="max-w-2xl" />
        <ul className="mt-16 grid gap-6 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.title} className="rounded-3xl border border-ink-900/10 bg-cream-100/60 p-8">
              <h3 className="text-xl font-medium text-ink-900">{item.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

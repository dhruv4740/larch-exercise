import { FaqList, type Faq } from "@/components/FaqList";
import { SectionHeading } from "@/components/sections/SectionHeading";

export function FaqGroups({ heading, groups }: { heading: string; groups: { heading: string; items: Faq[] }[] }) {
  return (
    <section id="faq" className="scroll-mt-8 bg-cream-50">
      <div className="mx-auto max-w-4xl px-6 py-24 md:py-32">
        <SectionHeading kicker="Questions" title={heading} />
        {groups.map((group) => (
          <div key={group.heading} className="mt-14">
            <p className="kicker mb-2 text-forest-700">{group.heading}</p>
            <FaqList items={group.items} />
          </div>
        ))}
      </div>
    </section>
  );
}

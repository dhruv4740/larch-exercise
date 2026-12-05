import { FaqList, type Faq } from "@/components/FaqList";
import { SectionHeading } from "@/components/sections/SectionHeading";

export function FaqSection({ items, title = "Short answers." }: { items: Faq[]; title?: string }) {
  return (
    <section id="faq" className="scroll-mt-8 bg-cream-50">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[1fr_1.6fr] md:py-32">
        <SectionHeading kicker="Questions" title={title} />
        <FaqList items={items} />
      </div>
    </section>
  );
}

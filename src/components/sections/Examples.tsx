import { SectionHeading } from "@/components/sections/SectionHeading";

type ExamplesProps = { heading: string; items: { monthly: number; yearly: number }[]; note: string };

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export function Examples({ heading, items, note }: ExamplesProps) {
  return (
    <section id="examples" className="scroll-mt-8 bg-cream-50">
      <div className="mx-auto max-w-6xl px-6 pt-24 md:pt-32">
        <SectionHeading kicker="The numbers" title={heading} className="max-w-2xl" />
        <table className="mt-12 w-full max-w-2xl text-left text-[15px] text-ink-900">
          <caption className="pb-4 text-left text-sm text-ink-600">What a monthly goal adds up to in a year</caption>
          <thead>
            <tr className="border-b border-ink-900/15">
              <th scope="col" className="py-3 pr-6 font-medium">Each month</th>
              <th scope="col" className="py-3 font-medium">In a year</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.monthly} className="border-b border-ink-900/10">
                <th scope="row" className="py-4 pr-6 font-normal">{money(item.monthly)} a month</th>
                <td className="py-4">{money(item.yearly)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 max-w-2xl text-sm text-ink-600">{note}</p>
      </div>
    </section>
  );
}

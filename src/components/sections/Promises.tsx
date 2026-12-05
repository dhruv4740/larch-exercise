import { SectionHeading } from "@/components/sections/SectionHeading";

const PROMISES = [
  { title: "Your bank stays your bank", body: "No new account to open and no card to switch. Larch works around the bank you have." },
  { title: "Nothing moves below your cushion", body: "If a week runs short, Larch waits. Your cushion is the line it never crosses." },
  { title: "Pause or stop anytime", body: "One switch pauses every move. Your money is always yours to pull back." },
];

export function Promises() {
  return (
    <section data-section="promises" className="bg-forest-900 text-cream-100">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <SectionHeading tone="dark" kicker="Our promises" title="Your money, your rules." className="max-w-2xl" />
        <ul className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-cream-100/10 md:grid-cols-3">
          {PROMISES.map((promise) => (
            <li key={promise.title} className="bg-forest-900 p-8">
              <h3 className="text-lg font-medium text-cream-50">{promise.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-cream-100/70">{promise.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

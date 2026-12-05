import type { ReactNode } from "react";
import { ContourField } from "@/components/sections/ContourField";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";

type FinalCtaProps = {
  title?: string;
  /** The button. Defaults to the waitlist popup. */
  action?: ReactNode;
  note?: string;
};

export function FinalCta({
  title = "Start with the cushion you want.",
  action = <WaitlistButton trackId="final_join_waitlist" />,
  note = "Free while in beta. Leave anytime.",
}: FinalCtaProps) {
  return (
    <section data-section="final_cta" className="relative isolate overflow-hidden bg-forest-900 text-cream-100">
      <ContourField />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-28 text-center md:py-36">
        <p className="kicker text-sage-300">Early access</p>
        <h2 className="font-display mt-5 text-balance text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.05] text-cream-50">
          {title}
        </h2>
        <div className="mt-9">{action}</div>
        <p className="mt-4 text-[13px] text-mist-400">{note}</p>
      </div>
    </section>
  );
}

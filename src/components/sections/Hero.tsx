import type { ReactNode } from "react";
import { ContourField } from "@/components/sections/ContourField";

type HeroProps = {
  kicker: string;
  headline: string;
  subtext: string;
  /** The main button. */
  action: ReactNode;
  /** One short line under the button that removes a worry. */
  note?: string;
};

/** The dark opening section every page starts with. Text arrives in order; the button comes last. */
export function Hero({ kicker, headline, subtext, action, note }: HeroProps) {
  return (
    <section data-section="hero" className="relative isolate overflow-hidden bg-forest-900 text-cream-100">
      <ContourField />
      <div className="relative mx-auto flex min-h-[min(100svh,56rem)] max-w-3xl flex-col items-center justify-center px-6 pb-20 pt-32 text-center">
        <p className="kicker animate-arrive text-sage-300">{kicker}</p>
        <h1
          className="font-display mt-5 animate-arrive text-balance text-[clamp(2.6rem,7vw,5.25rem)] leading-[1.02] text-cream-50"
          style={{ animationDelay: "100ms" }}
        >
          {headline}
        </h1>
        <p
          className="mt-6 max-w-xl animate-arrive text-pretty text-[17px] leading-relaxed text-cream-100/75"
          style={{ animationDelay: "200ms" }}
        >
          {subtext}
        </p>
        <div className="mt-9 animate-arrive" style={{ animationDelay: "350ms" }}>
          {action}
        </div>
        {note ? (
          <p className="mt-4 animate-arrive text-[13px] text-mist-400" style={{ animationDelay: "420ms" }}>
            {note}
          </p>
        ) : null}
      </div>
    </section>
  );
}

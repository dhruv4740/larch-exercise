"use client";

import { useId, useState } from "react";
import { track } from "@/lib/tracking";

export type Faq = { question: string; answer: string };

/**
 * Questions that open one at a time. Every answer stays in the HTML (just hidden),
 * so search engines and AI assistants can still read it.
 */
export function FaqList({ items }: { items: Faq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();

  return (
    <ul className="divide-y divide-ink-900/10 border-y border-ink-900/10">
      {items.map((item, index) => {
        const open = openIndex === index;
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;
        return (
          <li key={item.question}>
            <h3>
              <button
                id={buttonId}
                data-track={`faq_${item.question.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60)}`}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                  track(open ? "faq_close" : "faq_open", {
                    target: item.question.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60),
                    question: item.question,
                  });
                  setOpenIndex(open ? null : index);
                }}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-700"
              >
                {item.question}
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink-900/15 text-ink-600 transition-transform duration-300 ${open ? "rotate-45" : ""}`}
                >
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M6 1.5v9M1.5 6h9" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!open}
              className="max-w-2xl pb-6 pr-12 text-[15px] leading-relaxed text-ink-600"
            >
              {item.answer}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

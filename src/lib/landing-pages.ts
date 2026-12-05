// Landing pages are content, not code: one JSON file per page in src/content/landing-pages.
// This is our stand-in for a CMS. Each file becomes a page at /lp/<slug>.
// To give pages a new kind of field, add it to the LandingPage type and to parseLandingPage below.

import fs from "node:fs";
import path from "node:path";
import type { Faq } from "@/components/FaqList";

export type LandingPage = {
  slug: string;
  seo: {
    /** Shown in the browser tab and in Google results, followed by " · Larch". */
    title: string;
    description: string;
    /** false adds "noindex" and keeps the page out of the sitemap. */
    showInGoogle: boolean;
  };
  hero: {
    kicker: string;
    headline: string;
    subtext: string;
    ctaLabel: string;
    note?: string;
    /** Which popup the main buttons open. Defaults to "waitlist". */
    cta: "waitlist" | "goal";
  };
  benefits: {
    heading: string;
    items: { title: string; body: string }[];
  };
  faqs: Faq[];
  /** Short plain-language facts, shown as a list near the top. */
  facts?: string[];
  howItWorks?: { heading: string; steps: { title: string; body: string }[] };
  examples?: { heading: string; items: { monthly: number; yearly: number }[]; note: string };
  faqGroups?: { heading: string; items: Faq[] }[];
  /** ISO date (YYYY-MM-DD) of the last content change. Shown on the page and used as dateModified and sitemap lastmod. */
  updated?: string;
  /** Short name for the breadcrumb. Defaults to the capitalised slug. */
  breadcrumbName?: string;
  /** Heading of the closing call to action. */
  finalCtaTitle?: string;
};

const CONTENT_DIR = path.join(process.cwd(), "src", "content", "landing-pages");

export function getLandingPages(): LandingPage[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => parseLandingPage(JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8")), file));
}

export function getLandingPage(slug: string): LandingPage | undefined {
  return getLandingPages().find((page) => page.slug === slug);
}

type Fields = Record<string, unknown>;

/** Checks one content file and explains exactly what is wrong, so a typo fails the build loudly. */
export function parseLandingPage(raw: unknown, file: string): LandingPage {
  const fail = (field: string, problem: string): never => {
    throw new Error(`${file}: "${field}" ${problem}`);
  };
  const object = (value: unknown, field: string, allowed: string[]): Fields => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return fail(field, "must be an object");
    for (const key of Object.keys(value)) {
      if (!allowed.includes(key)) {
        fail(`${field === "(root)" ? "" : `${field}.`}${key}`, "is not a known field. Add it to LandingPage in src/lib/landing-pages.ts");
      }
    }
    return value as Fields;
  };
  const text = (value: unknown, field: string): string =>
    typeof value === "string" && value.trim() ? value : fail(field, "must be a non-empty string");
  const num = (value: unknown, field: string): number =>
    typeof value === "number" && Number.isFinite(value) ? value : fail(field, "must be a number");
  const isoDate = (value: unknown, field: string): string =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
      ? value
      : fail(field, "must be a date like 2026-12-05");
  const faqItems = (value: unknown, field: string): Faq[] =>
    list(value, field).map((v, index) => {
      const faq = object(v, `${field}[${index}]`, ["question", "answer"]);
      return { question: text(faq.question, `${field}[${index}].question`), answer: text(faq.answer, `${field}[${index}].answer`) };
    });
  const list = (value: unknown, field: string): unknown[] => (Array.isArray(value) ? value : fail(field, "must be a list"));

  const root = object(raw, "(root)", ["slug", "seo", "hero", "benefits", "faqs", "facts", "howItWorks", "examples", "faqGroups", "finalCtaTitle", "updated", "breadcrumbName"]);
  const slug = text(root.slug, "slug");
  if (`${slug}.json` !== file) fail("slug", `must match the file name (${file})`);

  const seo = object(root.seo, "seo", ["title", "description", "showInGoogle"]);
  const hero = object(root.hero, "hero", ["kicker", "headline", "subtext", "ctaLabel", "note", "cta"]);
  if (hero.cta !== undefined && hero.cta !== "waitlist" && hero.cta !== "goal") fail("hero.cta", 'must be "waitlist" or "goal"');
  const benefits = object(root.benefits, "benefits", ["heading", "items"]);

  const parseSteps = () => {
    const h = object(root.howItWorks, "howItWorks", ["heading", "steps"]);
    return {
      heading: text(h.heading, "howItWorks.heading"),
      steps: list(h.steps, "howItWorks.steps").map((v, i) => {
        const st = object(v, `howItWorks.steps[${i}]`, ["title", "body"]);
        return { title: text(st.title, `howItWorks.steps[${i}].title`), body: text(st.body, `howItWorks.steps[${i}].body`) };
      }),
    };
  };
  const parseExamples = () => {
    const e = object(root.examples, "examples", ["heading", "items", "note"]);
    return {
      heading: text(e.heading, "examples.heading"),
      note: text(e.note, "examples.note"),
      items: list(e.items, "examples.items").map((v, i) => {
        const it = object(v, `examples.items[${i}]`, ["monthly", "yearly"]);
        return { monthly: num(it.monthly, `examples.items[${i}].monthly`), yearly: num(it.yearly, `examples.items[${i}].yearly`) };
      }),
    };
  };

  return {
    slug,
    seo: {
      title: text(seo.title, "seo.title"),
      description: text(seo.description, "seo.description"),
      showInGoogle: seo.showInGoogle !== false,
    },
    hero: {
      kicker: text(hero.kicker, "hero.kicker"),
      headline: text(hero.headline, "hero.headline"),
      subtext: text(hero.subtext, "hero.subtext"),
      ctaLabel: text(hero.ctaLabel, "hero.ctaLabel"),
      note: hero.note === undefined ? undefined : text(hero.note, "hero.note"),
      cta: hero.cta === "goal" ? "goal" : "waitlist",
    },
    benefits: {
      heading: text(benefits.heading, "benefits.heading"),
      items: list(benefits.items, "benefits.items").map((value, index) => {
        const item = object(value, `benefits.items[${index}]`, ["title", "body"]);
        return {
          title: text(item.title, `benefits.items[${index}].title`),
          body: text(item.body, `benefits.items[${index}].body`),
        };
      }),
    },
    faqs: list(root.faqs ?? [], "faqs").map((value, index) => {
      const faq = object(value, `faqs[${index}]`, ["question", "answer"]);
      return {
        question: text(faq.question, `faqs[${index}].question`),
        answer: text(faq.answer, `faqs[${index}].answer`),
      };
    }),
    facts: root.facts === undefined ? undefined : list(root.facts, "facts").map((v, i) => text(v, `facts[${i}]`)),
    howItWorks: root.howItWorks === undefined ? undefined : parseSteps(),
    examples: root.examples === undefined ? undefined : parseExamples(),
    faqGroups:
      root.faqGroups === undefined
        ? undefined
        : list(root.faqGroups, "faqGroups").map((v, i) => {
            const g = object(v, `faqGroups[${i}]`, ["heading", "items"]);
            return { heading: text(g.heading, `faqGroups[${i}].heading`), items: faqItems(g.items, `faqGroups[${i}].items`) };
          }),
    finalCtaTitle: root.finalCtaTitle === undefined ? undefined : text(root.finalCtaTitle, "finalCtaTitle"),
    updated: root.updated === undefined ? undefined : isoDate(root.updated, "updated"),
    breadcrumbName: root.breadcrumbName === undefined ? undefined : text(root.breadcrumbName, "breadcrumbName"),
  };
}

/** Short page name for the breadcrumb. */
export function breadcrumbName(page: LandingPage): string {
  return page.breadcrumbName ?? page.slug.charAt(0).toUpperCase() + page.slug.slice(1);
}

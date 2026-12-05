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
  };
  benefits: {
    heading: string;
    items: { title: string; body: string }[];
  };
  faqs: Faq[];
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
  const list = (value: unknown, field: string): unknown[] => (Array.isArray(value) ? value : fail(field, "must be a list"));

  const root = object(raw, "(root)", ["slug", "seo", "hero", "benefits", "faqs"]);
  const slug = text(root.slug, "slug");
  if (`${slug}.json` !== file) fail("slug", `must match the file name (${file})`);

  const seo = object(root.seo, "seo", ["title", "description", "showInGoogle"]);
  const hero = object(root.hero, "hero", ["kicker", "headline", "subtext", "ctaLabel", "note"]);
  const benefits = object(root.benefits, "benefits", ["heading", "items"]);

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
  };
}

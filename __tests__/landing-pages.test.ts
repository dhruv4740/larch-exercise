import { site } from "@/config/site";
import { getLandingPages, parseLandingPage } from "@/lib/landing-pages";

const pages = getLandingPages();

describe("landing page content", () => {
  it("has at least one page", () => {
    expect(pages.length).toBeGreaterThan(0);
  });

  it("uses each slug once", () => {
    const slugs = pages.map((page) => page.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(pages)("$slug: the title fits in a Google result (60 characters with the brand)", (page) => {
    expect(`${page.seo.title} · ${site.name}`.length).toBeLessThanOrEqual(60);
  });

  it.each(pages)("$slug: the description is 70 to 160 characters", (page) => {
    expect(page.seo.description.length).toBeGreaterThanOrEqual(70);
    expect(page.seo.description.length).toBeLessThanOrEqual(160);
  });
});

describe("parseLandingPage", () => {
  const valid = {
    slug: "demo",
    seo: { title: "Title", description: "Description" },
    hero: { kicker: "Kicker", headline: "Headline", subtext: "Subtext", ctaLabel: "Join" },
    benefits: { heading: "Heading", items: [] },
    faqs: [],
  };

  it("accepts a complete page", () => {
    expect(parseLandingPage(valid, "demo.json")).toMatchObject({ slug: "demo", seo: { showInGoogle: true } });
  });

  it("says which field is missing", () => {
    expect(() => parseLandingPage({ ...valid, hero: { ...valid.hero, headline: "" } }, "demo.json")).toThrow(
      'demo.json: "hero.headline" must be a non-empty string',
    );
  });

  it("refuses fields the template does not know about", () => {
    expect(() => parseLandingPage({ ...valid, hero: { ...valid.hero, video: "intro.mp4" } }, "demo.json")).toThrow(
      '"hero.video" is not a known field',
    );
  });

  it("needs the slug to match the file name", () => {
    expect(() => parseLandingPage(valid, "other.json")).toThrow('"slug" must match the file name');
  });
});

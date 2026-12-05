/** @jest-environment node */
// Node environment: the llms.txt route needs the global Response, which jsdom hides.
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import { GET } from "@/app/llms.txt/route";
import { createElement } from "react";
import { LandingPageTemplate } from "@/components/landing/LandingPageTemplate";
import LandingPageRoute, { generateMetadata } from "@/app/lp/[slug]/page";
import sitemap from "@/app/sitemap";
import { getLandingPage, parseLandingPage } from "@/lib/landing-pages";
import robots from "@/app/robots";
import { homeFaqs } from "@/content/home";

describe("robots", () => {
  it("blocks /api/ for everyone, names AI crawlers and lists the sitemap", () => {
    const { rules, sitemap } = robots();
    const list = Array.isArray(rules) ? rules : [rules];
    const star = list.find((r) => r.userAgent === "*");
    expect(star?.disallow).toBe("/api/");
    const agents = list.flatMap((r) => r.userAgent ?? []);
    expect(agents).toEqual(expect.arrayContaining(["GPTBot", "ClaudeBot"]));
    expect(sitemap).toMatch(/\/sitemap\.xml$/);
  });
});

describe("llms.txt", () => {
  it("is plain text with the brand, the goals page and FAQ questions", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    const body = await res.text();
    expect(body).toContain("# Larch");
    expect(body).toContain("/lp/goals");
    expect(body).toContain(homeFaqs[0].question);
  });
});

describe("home page", () => {
  it("renders FAQPage structured data", () => {
    const html = renderToStaticMarkup(HomePage());
    const json = html.match(/<script type="application\/ld\+json">.*?<\/script>/g) ?? [];
    expect(json.some((j) => j.includes('"FAQPage"') && j.includes(homeFaqs[0].question))).toBe(true);
  });
});

describe("landing page SEO", () => {
  const goals = getLandingPage("goals")!;
  const graphOf = async () => {
    const ui = await LandingPageRoute({ params: Promise.resolve({ slug: "goals" }) } as never);
    const html = renderToStaticMarkup(ui);
    const scripts = html.match(/<script type="application\/ld\+json">.*?<\/script>/g) ?? [];
    expect(scripts).toHaveLength(1);

    return JSON.parse(scripts[0]!.replace(/<\/?script[^>]*>/g, "")) as { "@graph": Record<string, any>[] };  // eslint-disable-line @typescript-eslint/no-explicit-any
  };

  it("has one linked @graph", async () => {
    const graph = (await graphOf())["@graph"];
    expect(graph.map((n) => n["@type"]).sort()).toEqual(["BreadcrumbList", "FAQPage", "Organization", "WebPage", "WebSite"]);
    const ids = graph.map((n) => n["@id"]);
    const byType = (t: string) => graph.find((n) => n["@type"] === t)!;
    const webPage = byType("WebPage");
    for (const ref of [webPage.isPartOf, webPage.publisher, webPage.about, webPage.breadcrumb, byType("WebSite").publisher, byType("FAQPage").isPartOf]) {
      expect(ids).toContain(ref["@id"]);
    }
    expect(byType("BreadcrumbList").itemListElement[1].name).toBe("Goals");
    expect(webPage.dateModified).toBe("2026-12-05");
    expect(webPage.primaryImageOfPage).toMatch(/^https?:\/\/.*\/lp\/goals\/opengraph-image$/);
  });

  it("renders the breadcrumb and the updated date", () => {
    const html = renderToStaticMarkup(createElement(LandingPageTemplate, { page: goals }));
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-current="page">Goals<');
    expect(html).toContain('data-track="breadcrumb_home"');
    expect(html).toContain('<time dateTime="2026-12-05">Updated 5 December 2026</time>');
  });

  it("puts lastModified in the sitemap only for pages with updated", () => {
    const entries = sitemap();
    expect(entries.find((e) => e.url.endsWith("/lp/goals"))?.lastModified).toBe("2026-12-05");
    for (const e of entries.filter((e) => !e.url.endsWith("/lp/goals"))) expect(e.lastModified).toBeUndefined();
  });

  it("parseLandingPage accepts updated and breadcrumbName but rejects unknown keys", () => {
    const base = {
      slug: "demo",
      seo: { title: "Title", description: "Description" },
      hero: { kicker: "K", headline: "H", subtext: "S", ctaLabel: "Join" },
      benefits: { heading: "B", items: [] },
    };
    const ok = parseLandingPage({ ...base, updated: "2026-12-05", breadcrumbName: "Demo" }, "demo.json");
    expect(ok.updated).toBe("2026-12-05");
    expect(ok.breadcrumbName).toBe("Demo");
    expect(() => parseLandingPage({ ...base, bogus: 1 }, "demo.json")).toThrow(/bogus/);
  });

  it("generateMetadata keeps the Open Graph basics", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "goals" }) } as never);
    expect(meta.openGraph).toMatchObject({ url: "/lp/goals", locale: "en_US" });
  });
});

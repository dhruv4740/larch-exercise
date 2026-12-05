/** @jest-environment node */
// Node environment: the llms.txt route needs the global Response, which jsdom hides.
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import { GET } from "@/app/llms.txt/route";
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

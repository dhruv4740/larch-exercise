import { site } from "@/config/site";
import { homeFaqs } from "@/content/home";
import { getLandingPages } from "@/lib/landing-pages";

export const dynamic = "force-static";

export function GET() {
  const pages = getLandingPages().filter((page) => page.seo.showInGoogle);
  const goals = pages.find((page) => page.slug === "goals");
  const faqs = [
    ...homeFaqs,
    ...pages.flatMap((page) => [...page.faqs, ...(page.faqGroups ?? []).flatMap((group) => group.items)]),
  ];
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "Larch is a made-up company created for a hiring exercise. It is not a real financial product, and nothing on this site is an offer of any service.",
    "",
    "## Pages",
    "",
    `- [${site.name} · ${site.tagline}](${site.url}/): ${site.description}`,
    ...pages.map((page) => `- [${page.seo.title}](${site.url}/lp/${page.slug}): ${page.seo.description}`),
  ];
  if (goals?.facts?.length) {
    lines.push("", "## Key facts", "", ...goals.facts.map((fact) => `- ${fact}`));
  }
  lines.push("", "## FAQ");
  for (const faq of faqs) lines.push("", `### ${faq.question}`, "", faq.answer);
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

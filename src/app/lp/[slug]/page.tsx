import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { LandingPageTemplate } from "@/components/landing/LandingPageTemplate";
import { site } from "@/config/site";
import { faqPageSchema } from "@/lib/faq-schema";
import { breadcrumbName, getLandingPage, getLandingPages } from "@/lib/landing-pages";

// Every landing page is built ahead of time from src/content/landing-pages. Unknown slugs are a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getLandingPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lp/[slug]">): Promise<Metadata> {
  const page = getLandingPage((await params).slug);
  if (!page) return {};
  const url = `/lp/${page.slug}`;
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: url },
    robots: page.seo.showInGoogle ? undefined : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: site.name,
      title: page.seo.title,
      description: page.seo.description,
      url,
    },
  };
}

export default async function LandingPageRoute({ params }: PageProps<"/lp/[slug]">) {
  const page = getLandingPage((await params).slug);
  if (!page) notFound();
  const url = `${site.url}/lp/${page.slug}`;
  const faqs = [...page.faqs, ...(page.faqGroups ?? []).flatMap((group) => group.items)];
  const org = { "@id": `${site.url}/#organization` };
  const webSite = { "@id": `${site.url}/#website` };
  const webPage = { "@id": `${url}#webpage` };
  const graph: object[] = [
    { "@type": "Organization", ...org, name: site.name, url: site.url, description: site.description },
    { "@type": "WebSite", ...webSite, name: site.name, url: site.url, publisher: org },
    {
      "@type": "WebPage",
      ...webPage,
      url,
      name: page.seo.title,
      description: page.seo.description,
      inLanguage: "en-US",
      isPartOf: webSite,
      publisher: org,
      about: org,
      breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: `${url}/opengraph-image`,
      ...(page.updated ? { dateModified: page.updated } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: breadcrumbName(page), item: url },
      ],
    },
  ];
  if (faqs.length > 0) {
    const faqPage: Record<string, unknown> = { ...faqPageSchema(faqs), "@id": `${url}#faq`, isPartOf: webPage };
    delete faqPage["@context"];
    graph.push(faqPage);
  }
  const structuredData = { "@context": "https://schema.org", "@graph": graph };
  return (
    <>
      <JsonLd data={structuredData} />
      <LandingPageTemplate page={page} />
    </>
  );
}

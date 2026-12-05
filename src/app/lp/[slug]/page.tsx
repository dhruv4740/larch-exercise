import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPageTemplate } from "@/components/landing/LandingPageTemplate";
import { site } from "@/config/site";
import { getLandingPage, getLandingPages } from "@/lib/landing-pages";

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
  return <LandingPageTemplate page={page} />;
}

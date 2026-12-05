import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getLandingPages } from "@/lib/landing-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const landingPages = getLandingPages()
    .filter((page) => page.seo.showInGoogle)
    .map((page) => ({ url: `${site.url}/lp/${page.slug}`, ...(page.updated ? { lastModified: page.updated } : {}) }));
  return [{ url: `${site.url}/` }, ...landingPages];
}

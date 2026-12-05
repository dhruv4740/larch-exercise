// One place for the brand's name, line and public address.

function resolveSiteUrl(): string {
  // Set NEXT_PUBLIC_SITE_URL to your live address so canonical links, Open Graph tags
  // and the sitemap point at it. Vercel and Netlify fill in a fallback on their own.
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    process.env.URL ||
    "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

export const site = {
  name: "Larch",
  tagline: "Save the extra. Keep the cushion.",
  description:
    "Larch moves the extra cash in your checking account into savings and always keeps the cushion you choose.",
  url: resolveSiteUrl(),
};

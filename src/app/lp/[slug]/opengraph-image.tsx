import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { getLandingPage, getLandingPages } from "@/lib/landing-pages";

// The picture shown when a landing page is shared.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getLandingPages().map((page) => ({ slug: page.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const page = getLandingPage((await params).slug);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#16231a",
          color: "#f4efdf",
        }}
      >
        <div style={{ fontSize: 44, color: "#c9d69b" }}>{site.name.toLowerCase()}</div>
        <div style={{ fontSize: 80, lineHeight: 1.04, maxWidth: 960 }}>{page?.hero.headline ?? site.tagline}</div>
        <div style={{ fontSize: 24, color: "#a6ae95" }}>A made-up savings app, built for a hiring exercise</div>
      </div>
    ),
    size,
  );
}

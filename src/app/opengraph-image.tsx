import { ImageResponse } from "next/og";
import { site } from "@/config/site";

// The picture shown when a link to the site is shared.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
        <div style={{ fontSize: 44, color: "#c9d69b" }}>larch</div>
        <div style={{ fontSize: 88, lineHeight: 1.04, maxWidth: 920 }}>{site.tagline}</div>
        <div style={{ fontSize: 24, color: "#a6ae95" }}>A made-up savings app, built for a hiring exercise</div>
      </div>
    ),
    size,
  );
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't write AGENTS.md into the project on every `next dev`.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

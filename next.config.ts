import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  basePath: "/slip-check",
  agentRules: false,
  experimental: {
    agentFeedback: true,
  },
  env: {
    SLIP_VERIFY_ENDPOINT: process.env.SLIP_VERIFY_ENDPOINT ?? "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: { unoptimized: true },
};

export default nextConfig;

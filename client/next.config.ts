import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker: build a self-contained server (.next/standalone) with only the files it needs.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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

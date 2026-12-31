import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The landing page used to live at /welcome; it is now the front page.
  async redirects() {
    return [{ source: "/welcome", destination: "/", permanent: false }];
  },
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

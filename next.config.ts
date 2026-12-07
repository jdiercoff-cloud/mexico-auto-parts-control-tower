import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds plain HTML/JS into ./out for static hosts
// (Firebase Hosting, GitHub Pages, ...). Those features need a Next server,
// so they are switched off in that mode. Normal (Vercel) builds are unchanged.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export", trailingSlash: true } : {}),
  /* config options here */
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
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

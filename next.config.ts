import type { NextConfig } from "next";

const config: NextConfig = {
  // Plain HTML files in /out, for GitHub Pages or any static host.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Set by the deploy workflow when the site lives in a subfolder, e.g. /iishikawalia
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  turbopack: { root: import.meta.dirname },
};

export default config;

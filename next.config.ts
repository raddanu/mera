import type { NextConfig } from "next";
const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export", trailingSlash: true } : {}),
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // GitHub Pages serves static files and cannot run the lead handler.
  pageExtensions: staticExport ? ["tsx", "ts"] : ["tsx", "ts", "server.ts"],
  devIndicators: false,
  poweredByHeader: false,
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST
    ? [process.env.CODEX_PREVIEW_HOST]
    : [],
  images: {
    unoptimized: staticExport,
    qualities: [75, 85],
    formats: ["image/webp"],
  },
};
export default nextConfig;

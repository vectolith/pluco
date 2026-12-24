import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Static export so the demo can be hosted on GitHub Pages.
  output: "export",
  images: { unoptimized: true },
  // React Compiler is stable in Next.js 16 and reduces avoidable client re-renders.
  reactCompiler: true,
  serverExternalPackages: ["@base-org/account"],
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
};

export default nextConfig;

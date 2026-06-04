import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // This prototype is its own deploy root; pin it so Turbopack doesn't infer a
  // parent workspace lockfile when nested under a monorepo locally.
  turbopack: { root: __dirname },
};

export default nextConfig;

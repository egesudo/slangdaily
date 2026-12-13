import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

// Empty turbopack config: dev runs on Turbopack (Serwist is disabled there); production builds use webpack.
const nextConfig: NextConfig = { turbopack: {} };

export default withSerwist(nextConfig);

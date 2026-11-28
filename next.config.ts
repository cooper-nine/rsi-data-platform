import type { NextConfig } from "next";

const flowBackendUrl = process.env.RSI_FLOW_BACKEND_URL ?? "http://127.0.0.1:39910";

const nextConfig: NextConfig = {
  distDir: process.env.RSI_FLOW_DIST_DIR ?? ".next",
  typescript: {
    ignoreBuildErrors: true,
  },
  output: process.env.RSI_FLOW_STATIC_EXPORT === "1" ? "export" : undefined,
  images: {
    unoptimized: true,
    localPatterns: [
      {
        pathname: "/horsecoder-storage/**",
      },
    ],
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }

    return [
      {
        source: "/flowTesting-core/:path*",
        destination: `${flowBackendUrl}/:path*`,
      }
    ];
  },
};

export default nextConfig;

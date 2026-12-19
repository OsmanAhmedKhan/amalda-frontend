import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  devIndicators: false,
  compress: false,
  poweredByHeader: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  productionBrowserSourceMaps: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
    optimizePackageImports: [
      "lucide-react",
      "@tanstack/react-query",
      "@supabase/ssr",
      "@supabase/supabase-js",
      "clsx",
      "tailwind-merge",
    ],
  },
};

export default nextConfig;

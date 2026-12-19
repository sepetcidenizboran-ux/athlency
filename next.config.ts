import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let phones on the local network open the dev server
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.trycloudflare.com"],
  experimental: {
    // athlete / club photo uploads: shrunk in the browser to well under 1 MB each, but a profile can send up to 6
    serverActions: { bodySizeLimit: "30mb" },
  },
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

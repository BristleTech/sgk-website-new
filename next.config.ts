import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a Cloudflare quick tunnel load dev-server assets when sharing the local site.
  allowedDevOrigins: ["*.trycloudflare.com"],
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // YouTube thumbnails for customer videos.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
};

export default nextConfig;

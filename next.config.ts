import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  compress: true,
  // Serve images in modern formats (AVIF first, WebP fallback) and let
  // next/image generate responsive sizes; SVGs below are vector and tiny.
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "getllccostcalculator.com" }],
        destination: "https://www.getllccostcalculator.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Immutable cache for versioned/static assets: images and icons are
        // fingerprinted by content, so a year-long cache is safe and makes
        // repeat visits effectively free.
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            // Permissive-safe CSP (22 Dec 2026 security hardening): allows
            // existing inline/GTM/https resources so nothing breaks, while
            // blocking object embeds, base-tag hijack and mixed content.
            key: "Content-Security-Policy",
            value:
              "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; frame-src https:; media-src 'self' data: blob: https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https:; upgrade-insecure-requests",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

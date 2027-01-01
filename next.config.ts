import type { NextConfig } from "next";

const securityHeaders = [
  // No other site may show SalonBook in a frame, where clicks can be stolen.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  // Browsers must trust the file type that the server sends.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only the address of the site, never the page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    // Service photos are hosted on ImgBB.
    remotePatterns: [{ protocol: "https", hostname: "i.ibb.co" }],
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

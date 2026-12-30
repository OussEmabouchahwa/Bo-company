import type { NextConfig } from "next";

// GitHub Pages only sends files, from a folder named after the repository: .github/workflows/pages.yml
const pages: NextConfig = process.env.NEXT_PUBLIC_STATIC
  ? { output: "export", basePath: new URL(process.env.NEXT_PUBLIC_SITE_URL!).pathname.replace(/\/$/, ""), images: { loader: "custom", loaderFile: "./lib/pages-image.ts", deviceSizes: [640, 1080, 1600], imageSizes: [256] }, headers: undefined }
  : {};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false, // it covers the account name in the admin
  images: { formats: ["image/avif", "image/webp"] },
  transpilePackages: ["three"],
  // the admin stays out of search engines and cannot be shown inside another site
  headers: async () => [
    // pictures and videos keep their name when they change: a week in the browser, then it asks again
    ...["/media/:path*", "/img/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] })),
    {
      source: "/admin/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    },
    {
      // the address of a quote is its key: it must not travel to other sites
      source: "/devis/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    },
  ],
  ...pages,
};

export default nextConfig;

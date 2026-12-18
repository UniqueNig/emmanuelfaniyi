import type { NextConfig } from "next";

// Inlined at build time; keeps cached data separate per release (lib/data/cache-key.ts).
const cacheBuildId = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now());

const nextConfig: NextConfig = {
  env: { CACHE_BUILD_ID: cacheBuildId },
  // pdfkit reads its font files from its own folder, so it must not be bundled.
  serverExternalPackages: ["pdfkit"],
  // Emmanuel's portfolio has one public address. Its /u/emmanuel pages, on
  // either deployment, forward there so links and search results never split.
  // On moving to a custom domain, change this AND Profile.mainUrl, and set
  // NEXT_PUBLIC_SITE_URL on the emmanuelfaniyi Vercel project.
  async redirects() {
    const main = "https://emmanuelfaniyi.vercel.app";
    const pages = [
      { source: "/u/emmanuel", destination: main },
      { source: "/u/emmanuel/:page(about|services|projects|contact)", destination: `${main}/:page` },
      { source: "/u/emmanuel/projects/:slug", destination: `${main}/projects/:slug` },
    ];
    return ["folonest.vercel.app", "emmanuelfaniyi.vercel.app"].flatMap((host) =>
      pages.map((p) => ({ ...p, has: [{ type: "host" as const, value: host }], permanent: true }))
    );
  },
  // Client concept pages live in public/samples/<name>/index.html; serve them
  // at the clean address /samples/<name>.
  async rewrites() {
    return [{ source: "/samples/:name", destination: "/samples/:name/index.html" }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
      { protocol: "https", hostname: "cdn.jsdelivr.net", pathname: "/**" },
      { protocol: "https", hostname: "cdn.simpleicons.org", pathname: "/**" },
      { protocol: "https", hostname: "api.dicebear.com", pathname: "/**" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;

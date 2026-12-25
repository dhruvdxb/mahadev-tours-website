import type { NextConfig } from "next";
import { officialSiteUrl, siteUrl } from "./lib/site-url.mjs";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "mahadev-tours-website\\.vercel\\.app" }],
      destination: `${officialSiteUrl}/:path*`,
      permanent: true,
    }];
  },
};

export default nextConfig;

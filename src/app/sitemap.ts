import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { listPublicPages } from "@/features/navigation/public-pages";

// The pages about sales depend on .env, unknown at build time
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...listPublicPages().map(({ href }) => href)].map((path) => ({
    url: new URL(path, siteConfig.url).href,
  }));
}

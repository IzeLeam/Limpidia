import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

/** Private pages are not blocked here: a search engine has to read a page to see its "noindex". */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

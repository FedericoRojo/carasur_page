import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // El panel y la API no tienen nada que indexar; /consulta no sirve sin una cotización guardada.
      disallow: ["/admin", "/api/", "/consulta"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

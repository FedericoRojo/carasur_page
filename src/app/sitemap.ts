import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

/** Solo las páginas públicas con contenido propio: ni el panel, ni la API, ni /consulta. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}${COTIZADOR_PATH}`, changeFrequency: "monthly", priority: 0.8 },
  ];
}

import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// En `next dev` expone los bindings locales (D1/R2 de wrangler.toml) vía getCloudflareContext().
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  // Si el admin sube fotos a un storage externo, agregar su dominio en `images.remotePatterns`.
};

export default nextConfig;

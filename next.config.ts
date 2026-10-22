import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// En `next dev` expone los bindings locales (D1/R2 de wrangler.toml) vía getCloudflareContext().
initOpenNextCloudflareForDev();

/**
 * Content Security Policy. En `true` el navegador bloquea lo que la política no permite. En `false`
 * va como `Report-Only`: registra en la consola cada recurso que bloquearía, pero no bloquea nada.
 * Si tras un cambio algo deja de cargar, volver a `false` mientras se ajusta la política.
 */
const ENFORCE_CSP = true;

/**
 * Dominios desde los que se cargan imágenes: el bucket público de R2 (`PUBLIC_R2_URL` en
 * wrangler.toml). Al conectar un dominio propio para las imágenes, agregarlo acá.
 */
const IMAGE_HOSTS = ["https://imagenes.carasurmodular.com"];

const isDev = process.env.NODE_ENV !== "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next inyecta scripts en línea para hidratar; 'unsafe-eval' solo lo usa el modo desarrollo.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
  // Google Fonts: la hoja de estilos de los íconos.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  // `blob:` es la vista previa de la foto que se sube desde el panel.
  `img-src 'self' data: blob: ${IMAGE_HOSTS.join(" ")}`,
  "connect-src 'self' https://challenges.cloudflare.com",
  // Turnstile se dibuja dentro de un iframe de Cloudflare.
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: ENFORCE_CSP ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
  // Nadie puede incrustar el sitio en un iframe (clickjacking). `frame-ancestors` hace lo mismo
  // en navegadores modernos; esta cabecera cubre a los viejos y el modo Report-Only.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  // 75 es el default; 90 lo usa la foto de desktop del hero (src/components/landing/Hero.tsx).
  images: { qualities: [75, 90] },
  // `www` también apunta al Worker (Custom Domain en wrangler.toml): se redirige a la raíz.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.carasurmodular.com" }],
        destination: "https://carasurmodular.com/:path*",
        permanent: true,
      },
    ];
  },
  // Si el admin sube fotos a un storage externo, agregar su dominio en `images.remotePatterns`.
  async headers() {
    // Los archivos estáticos (JS, CSS, imágenes de /public) los sirve Cloudflare sin pasar por
    // Next: sus cabeceras están en `public/_headers`.
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

export const siteConfig = {
  brand: "CARASUR",
  legalName: "Cara Sur Modular",
  /**
   * URL pública del sitio, sin barra final. Cambiarla al conectar el dominio propio: la usan
   * los metadatos (Open Graph), el sitemap y robots.txt.
   */
  url: "https://carasur-page.carasur-admin.workers.dev",
  contact: {
    email: "info@carasurmodular.com",
    /** Destino de las consultas que llegan desde el formulario del cotizador. */
    inquiryEmail: "carasurmodular@gmail.com",
    phoneDisplay: "+54 9 11 1234-5678",
    phoneHref: "tel:+5491112345678",
    whatsappNumber: "5491112345678",
  },
  instagram: {
    handle: "carasur",
    url: "https://www.instagram.com/carasurmodular",
  },
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${siteConfig.contact.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

import { Icon } from "@/components/ui/Icon";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

const CONTACT_LINKS = [
  { icon: "mail", href: `mailto:${siteConfig.contact.email}`, label: siteConfig.contact.email },
  { icon: "call", href: siteConfig.contact.phoneHref, label: siteConfig.contact.phoneDisplay },
];

export function SiteFooter() {
  return (
    <footer
      id="contacto"
      className="bg-background border-t border-outline-variant/60 scroll-mt-16 print:hidden"
    >
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 flex flex-col md:flex-row items-center justify-between gap-8 font-body-md text-body-md">
        <div className="flex flex-col items-center md:items-start gap-2">
          <BrandLogo className="h-28" />
          <span className="text-on-surface-variant text-sm">© 2026 {siteConfig.brand}</span>
        </div>

        <div className="flex flex-col gap-4 items-center md:items-end text-sm text-on-surface-variant">
          <span className="font-headline-sm text-headline-sm text-ink uppercase tracking-wider">Contacto</span>
          <div className="flex flex-col md:flex-row gap-6 items-center">
            {CONTACT_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex items-center hover:text-primary-strong transition-colors"
              >
                <Icon name={link.icon} className="text-lg mr-2 text-primary-strong" />
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

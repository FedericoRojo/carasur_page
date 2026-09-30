import { whatsappLink } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

export function SiteHeader() {
  return (
    <nav
      id="site-header"
      className="bg-background relative w-full border-b border-outline-variant/60 transition-all duration-300 print:hidden"
    >
      <div className="flex justify-between items-center h-16 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <a href="#" className="hover:opacity-80 transition-opacity">
          <BrandLogo className="h-12" priority />
        </a>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener"
          className="bg-primary px-6 py-2.5 rounded font-body-md text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          <span className="text-knockout-page">Consulta</span>
        </a>
      </div>
    </nav>
  );
}

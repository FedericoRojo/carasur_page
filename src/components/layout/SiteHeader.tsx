import { whatsappLink } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

export function SiteHeader() {
  return (
    <nav className="bg-background fixed top-0 w-full z-50 border-b border-outline-variant/60 transition-all duration-300 print:hidden">
      <div className="flex justify-between items-center h-20 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <a href="#" className="hover:opacity-80 transition-opacity">
          <BrandLogo className="h-16" priority />
        </a>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener"
          className="bg-primary text-on-primary px-6 py-2.5 rounded font-body-md text-sm font-semibold hover:bg-primary-hover transition-colors"
        >
          Consulta
        </a>
      </div>
    </nav>
  );
}

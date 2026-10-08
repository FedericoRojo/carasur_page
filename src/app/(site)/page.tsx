import { AboutSection } from "@/components/landing/AboutSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { Hero } from "@/components/landing/Hero";
import { LinesSection } from "@/components/landing/LinesSection";
import { PlansSection } from "@/components/landing/PlansSection";
import { getCotizadorCatalog } from "@/data/catalog";

// Lee D1 en cada request: nunca se prerenderiza con datos del build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCotizadorCatalog();

  return (
    <main>
      <Hero />
      <LinesSection catalog={catalog} />
      <GallerySection />
      <PlansSection />
      <AboutSection />
    </main>
  );
}

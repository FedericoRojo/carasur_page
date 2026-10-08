import type { Metadata } from "next";

import { AboutSection } from "@/components/landing/AboutSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { Hero } from "@/components/landing/Hero";
import { LinesSection } from "@/components/landing/LinesSection";
import { PlansSection } from "@/components/landing/PlansSection";
import { getCotizadorCatalog } from "@/data/catalog";
import { getFloorPlanItems, getWorkPhotos } from "@/data/gallery";

// El título, la descripción y Open Graph salen del layout raíz; acá solo se fija el canonical.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Lee D1 en cada request: nunca se prerenderiza con datos del build.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, workPhotos, floorPlans] = await Promise.all([
    getCotizadorCatalog(),
    getWorkPhotos(),
    getFloorPlanItems(),
  ]);

  return (
    <main>
      <Hero />
      <LinesSection catalog={catalog} />
      <GallerySection images={workPhotos} />
      <PlansSection items={floorPlans} />
      <AboutSection />
    </main>
  );
}

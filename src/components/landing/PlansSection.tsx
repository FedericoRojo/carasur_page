import { SectionHeader } from "@/components/ui/SectionHeader";
import { floorPlans } from "@/data/plans";
import { PlansGallery } from "./PlansGallery";

export function PlansSection() {
  return (
    <section id="planos" className="bg-background scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/60 pb-6">
          <SectionHeader eyebrow="Galería de planos" title="Plantas tipo" />
          <p className="text-sm text-on-surface-variant max-w-md">
            Algunas distribuciones de referencia. Cada proyecto se adapta a tu terreno, la orientación
            y la forma en que querés habitarlo.
          </p>
        </div>

        <PlansGallery plans={floorPlans} />
      </div>
    </section>
  );
}

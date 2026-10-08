import { ImageGallery } from "@/components/ui/ImageGallery";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { GalleryItem } from "@/types/gallery";

export function PlansSection({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="planos" className="bg-background scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/60 pb-6">
          <SectionHeader eyebrow="Guía" title="Planos de referencia" />
        </div>

        <ImageGallery
          items={items}
          columns="plans-3up"
          aspect="4/3"
          gap="md"
          maxInitial={6}
          showMore
          itemInfoMode="below"
        />
      </div>
    </section>
  );
}

import { Icon } from "@/components/ui/Icon";
import { ImageGallery } from "@/components/ui/ImageGallery";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteConfig } from "@/config/site";
import { getGalleryImages } from "@/data/gallery";


const { handle, url: profileUrl } = siteConfig.instagram;

/** Galería de obras. Por ahora con imágenes mockeadas (hasta 6). */
export async function GallerySection() {
  const images = await getGalleryImages(6);

  const instagramLink = (
    <a
      href={profileUrl}
      target="_blank"
      rel="noopener"
      className="group flex w-full flex-col items-center gap-6 rounded-xl border border-outline-variant/60 bg-background p-6 text-center transition-colors hover:border-primary sm:flex-row sm:p-8 sm:text-left"
    >
      <span className="w-14 h-14 shrink-0 rounded-2xl bg-primary text-surface-container-lowest flex items-center justify-center sm:w-16 sm:h-16">
        <InstagramIcon className="w-7 h-7 sm:w-8 sm:h-8" />
      </span>
      <div className="flex-1">
        <p className="font-headline-sm text-lg font-bold text-ink sm:text-xl">@{handle}</p>
        <p className="text-sm text-on-surface-variant">
          Mirá nuestras obras terminadas, el proceso de fabricación y cada implantación en su paisaje.
        </p>
      </div>
      <span className="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase text-primary-strong">
        Ver perfil
        <Icon name="arrow_forward" className="text-lg transition-transform group-hover:translate-x-1" />
      </span>
    </a>
  );

  return (
    <section id="obras" className="bg-surface-container-lowest border-y border-outline-variant/60 scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader eyebrow="Nuestras obras" title="Galería de obras" />
        </div>

        <ImageGallery
          items={images}
          columns="gallery-3x2"
          aspect="square"
          gap="md"
          maxInitial={6}
          showMore
          itemInfoMode="none"
          footerAction={instagramLink}
        />
      </div>
    </section>
  );
}

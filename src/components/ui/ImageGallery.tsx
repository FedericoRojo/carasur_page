"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { GalleryItem } from "@/types/gallery";

export interface ImageGalleryProps {
  items: GalleryItem[];
  // Sección
  eyebrow?: string | null;
  title?: string | null;
  description?: string | null;
  // Layout
  columns?: "gallery-3x2" | "plans-3up";
  aspect?: "square" | "4/3";
  gap?: "sm" | "md";
  // Comportamiento
  maxInitial?: number; // default 6
  showMore?: boolean; // default true
  showMoreLabel?: string; // default "Ver más"
  showLessLabel?: string; // default "Ver menos"
  // Visualización por ítem
  itemInfoMode?: "none" | "overlay" | "below";
  // Extra
  footerAction?: React.ReactNode;
  withLightbox?: boolean; // default true
  className?: string;
}

export function ImageGallery({
  items,
  eyebrow = null,
  title = null,
  description = null,
  columns = "gallery-3x2",
  aspect = "square",
  gap = "md",
  maxInitial = 6,
  showMore = true,
  showMoreLabel = "Ver más",
  showLessLabel = "Ver menos",
  itemInfoMode = "none",
  footerAction,
  withLightbox = true,
  className,
}: ImageGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const hasMore = showMore && items.length > maxInitial;
  const shouldShowAll = expanded || items.length <= maxInitial;
  const visibleItems = shouldShowAll ? items : items.slice(0, maxInitial);

  const selectedImage = selectedIndex !== null ? items[selectedIndex] : null;
  const totalItems = items.length;

  const openDialog = (index: number) => {
    if (!withLightbox) return;
    setSelectedIndex(index);
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setSelectedIndex(null);
  };

  const goToPrevious = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev === 0 ? totalItems - 1 : prev! - 1));
  };

  const goToNext = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev === totalItems - 1 ? 0 : prev! + 1));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeDialog();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, []);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      closeDialog();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPrevious();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNext();
    }
  };

  const gridCols = {
    "gallery-3x2": "grid-cols-2 md:grid-cols-3",
    "plans-3up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  }[columns];

  const gapClass = gap === "sm" ? "gap-3 md:gap-4" : "gap-4 md:gap-6";

  const aspectClass = aspect === "square" ? "aspect-square" : "aspect-4/3";

  const showSectionHeader = title || eyebrow || description;

  return (
    <>
      <div className={cn("flex flex-col gap-10", className)}>
        {showSectionHeader && (
          <div className="flex flex-col gap-4">
            {(title || eyebrow) && (
              <SectionHeader eyebrow={(eyebrow as string) || ""} title={(title as string) || ""} />
            )}
            {description && (
              <p className="max-w-3xl text-base text-on-surface-variant">
                {description}
              </p>
            )}
          </div>
        )}

        <ul
          className={cn(
            "grid transition-all duration-500 ease-in-out will-change-auto",
            gridCols,
            gapClass
          )}
        >
          {visibleItems.map((item, index) => (
            <li key={item.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => openDialog(index)}
                className={cn(
                  "group relative block w-full overflow-hidden rounded-xl bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  aspectClass
                )}
              >
                <Image
                  src={item.imageUrl}
                  alt={item.alt}
                  fill
                  sizes={
                    columns === "plans-3up"
                      ? "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      : "(min-width: 768px) 33vw, 50vw"
                  }
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  unoptimized
                />
                {withLightbox && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-300 group-hover:bg-ink/20">
                    <span className="flex items-center gap-1.5 rounded-full bg-surface-container-lowest/90 px-3 py-1 font-label-caps text-[0.65rem] uppercase text-ink opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                      <Icon name="zoom_in" className="text-base" />
                      Ampliar
                    </span>
                  </span>
                )}
              </button>

              {itemInfoMode !== "none" && (item.title || item.meta || item.description) && (
                <div className="mt-4 flex flex-col gap-2">
                  {(item.title || item.meta) && (
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      {item.title && (
                        <h3 className="font-headline-sm text-lg font-semibold text-ink">
                          {item.title}
                        </h3>
                      )}
                      {item.meta && (
                        <span className="font-label-caps text-label-caps uppercase text-primary-strong">
                          {item.meta}
                        </span>
                      )}
                    </div>
                  )}
                  {item.description && (
                    <p className="text-sm leading-relaxed text-on-surface-variant line-clamp-4">
                      {item.description}
                    </p>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>

        {hasMore && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="group inline-flex items-center gap-2 rounded-full border border-outline-variant/60 bg-background px-5 py-2 font-label-caps text-label-caps uppercase text-primary-strong transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>{expanded ? showLessLabel : showMoreLabel}</span>
              <Icon
                name="expand_more"
                className={cn(
                  "text-lg transition-transform duration-500 ease-in-out",
                  expanded && "rotate-180"
                )}
              />
            </button>
          </div>
        )}

        {footerAction && <div>{footerAction}</div>}
      </div>

      {withLightbox && (
        <dialog
          ref={dialogRef}
          onClick={handleBackdropClick}
          onKeyDown={handleKeyDown}
          className={cn(
            "m-0 h-dvh w-dvw max-h-none max-w-none border-none bg-transparent p-0",
            "backdrop:bg-ink/70 backdrop:backdrop-blur-sm open:flex open:flex-col open:items-center open:justify-center"
          )}
        >
          {selectedImage && (
            <div className="relative flex h-full w-full items-center justify-center p-4 md:p-8">
              <button
                type="button"
                onClick={closeDialog}
                aria-label="Cerrar imagen"
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/90 text-ink shadow-lg backdrop-blur-sm transition-colors hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background md:right-6 md:top-6"
              >
                <Icon name="close" className="text-2xl" />
              </button>

              {totalItems > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPrevious}
                    aria-label="Imagen anterior"
                    className="absolute left-2 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/90 text-ink shadow-lg backdrop-blur-sm transition-colors hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background md:left-6"
                  >
                    <Icon name="chevron_left" className="text-2xl" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Imagen siguiente"
                    className="absolute right-2 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-lowest/90 text-ink shadow-lg backdrop-blur-sm transition-colors hover:bg-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background md:right-6"
                  >
                    <Icon name="chevron_right" className="text-2xl" />
                  </button>
                </>
              )}

              <div className="relative flex h-full max-h-[90dvh] w-full max-w-[90dvw] items-center justify-center">
                <Image
                  src={selectedImage.imageUrl}
                  alt={selectedImage.alt}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                  unoptimized
                />
              </div>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}

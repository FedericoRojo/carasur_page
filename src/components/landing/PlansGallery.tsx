"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { FloorPlan } from "@/data/plans";
import { cn } from "@/lib/cn";
import { formatArea } from "@/lib/cotizador/format";

/** Grilla de planos; al hacer click se abre el plano en grande, con flechas para recorrer el resto. */
export function PlansGallery({ plans }: { plans: FloorPlan[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null && !dialog.open) dialog.showModal();
    if (openIndex === null && dialog.open) dialog.close();
  }, [openIndex]);

  const step = (delta: number) =>
    setOpenIndex((current) => (current === null ? null : (current + delta + plans.length) % plans.length));

  const plan = openIndex === null ? null : plans[openIndex];

  return (
    <>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="group w-full h-full text-left bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden flex flex-col transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="relative aspect-4/3 bg-surface-container-lowest border-b border-outline-variant/60">
                <Image
                  src={item.image}
                  alt={`Plano ${item.title}`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-ink/80 text-surface-container-lowest flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Icon name="zoom_in" className="text-xl" />
                </span>
              </div>
              <div className="p-5 flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-headline-sm text-lg font-bold uppercase text-ink">{item.title}</h3>
                  <span className="text-sm font-semibold text-primary-strong">{formatArea(item.area)}</span>
                </div>
                <p className="text-sm text-on-surface-variant">{item.description}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={plan ? `Plano ${plan.title}` : undefined}
        onClose={() => setOpenIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        // Click en el fondo (fuera del contenido) cierra el visor.
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpenIndex(null);
        }}
        className="m-auto w-[min(1100px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] rounded-xl bg-surface-container-lowest p-0 backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
      >
        {plan && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-outline-variant/60 px-5 py-3">
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-ink">{plan.title}</h3>
                <p className="text-xs text-on-surface-variant">
                  {formatArea(plan.area)} · {plan.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label="Cerrar"
                className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-ink hover:bg-surface-container"
              >
                <Icon name="close" className="text-xl" />
              </button>
            </div>

            <div className="relative h-[min(70dvh,720px)]">
              <Image src={plan.image} alt={`Plano ${plan.title}`} fill sizes="1100px" className="object-contain p-4" />
              {plans.length > 1 && (
                <>
                  <GalleryArrow direction="prev" onClick={() => step(-1)} />
                  <GalleryArrow direction="next" onClick={() => step(1)} />
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function GalleryArrow({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isPrev ? "Plano anterior" : "Plano siguiente"}
      className={cn(
        "absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest shadow-md ring-1 ring-outline-variant/60 flex items-center justify-center text-ink hover:bg-primary-container transition-colors",
        isPrev ? "left-3" : "right-3",
      )}
    >
      <Icon name={isPrev ? "chevron_left" : "chevron_right"} className="text-2xl" />
    </button>
  );
}

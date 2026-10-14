import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckListItem } from "@/components/ui/CheckListItem";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatArea, formatUsd } from "@/lib/cotizador/format";
import { cotizadorHref } from "@/lib/cotizador/routes";
import { getStandardEquipment } from "@/lib/cotizador/selectors";
import type { Catalog, Line } from "@/lib/cotizador/types";

/** Líneas del catálogo (las mismas que ofrece el cotizador), cada una con acceso directo a cotizarla. */
export function LinesSection({ catalog }: { catalog: Catalog }) {
  const minArea = catalog.surfaceConfig.minValue;

  return (
    <section id="lineas" className="bg-background scroll-mt-4">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/60 pb-6">
          <SectionHeader eyebrow="Catálogo modular" title="Líneas y modelos" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catalog.lines.map((line) => (
            <LineCard
              key={line.id}
              line={line}
              includedItems={getStandardEquipment(catalog, line.id)}
              minArea={minArea}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface LineCardProps {
  line: Line;
  includedItems: string[];
  /** Superficie mínima cotizable: con ella se calcula el precio "desde". */
  minArea: number;
}

function LineCard({ line, includedItems, minArea }: LineCardProps) {
  return (
    <Card className="group overflow-hidden flex flex-col transition-shadow hover:shadow-lg">
      {line.photo && (
        <div className="relative h-56 bg-surface-container">
          <Image
            src={line.photo}
            alt={`Línea ${line.name}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
          {line.pricePerDimension !== null && (
            <span className="absolute top-3 left-3 rounded-full bg-sage-container text-sage px-2.5 py-1 text-[11px] font-bold">
              {formatUsd(line.pricePerDimension)} / m²
            </span>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-2">
          {/* Sin foto, el precio por m² va arriba del nombre en vez de sobre la imagen. */}
          {!line.photo && line.pricePerDimension !== null && (
            <span className="self-start rounded-full bg-sage-container text-sage px-2.5 py-1 text-[11px] font-bold">
              {formatUsd(line.pricePerDimension)} / m²
            </span>
          )}
          <h3 className="font-headline-sm text-xl font-bold uppercase text-ink">{line.name}</h3>
          {line.description && <p className="text-sm text-on-surface-variant">{line.description}</p>}
        </div>

        {includedItems.length > 0 && (
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block mb-2">
              Incluido de serie
            </span>
            <ul className="text-sm text-ink space-y-1">
              {includedItems.map((item) => (
                <CheckListItem key={item} iconClassName="text-sage">
                  {item}
                </CheckListItem>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-4 border-t border-outline-variant/60 pt-4">
          <LineStartingPrice line={line} minArea={minArea} />
          <ButtonLink href={cotizadorHref(line.slug)} icon="arrow_forward" className="w-full py-3">
            Cotizar esta línea
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}

function LineStartingPrice({ line, minArea }: { line: Line; minArea: number }) {
  return (
    <div>
      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
        Desde
      </span>
      {line.pricePerDimension === null ? (
        <span className="font-headline-sm text-lg font-bold text-ink">A consultar</span>
      ) : (
        <p className="font-headline-sm text-lg font-bold text-ink">
          {formatUsd(line.pricePerDimension * minArea)}{" "}
          <span className="font-body-md text-xs font-normal text-on-surface-variant">
            ({formatArea(minArea)})
          </span>
        </p>
      )}
    </div>
  );
}

import Image from "next/image";

import { formatArea } from "@/lib/cotizador/format";
import type { Line } from "@/lib/cotizador/types";

export function SidebarPreview({ line, area }: { line: Line; area: number }) {
  return (
    <div className="relative h-44 rounded-lg overflow-hidden border border-outline-variant/40 bg-surface-container">
      <Image
        key={line.id}
        src={line.photo}
        alt={`Vista de la Línea ${line.name}`}
        fill
        sizes="384px"
        className="object-cover transition-opacity duration-300"
      />
      <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
        <PreviewBadge>{line.name.toUpperCase()}</PreviewBadge>
        <PreviewBadge>{formatArea(area)}</PreviewBadge>
      </div>
    </div>
  );
}

function PreviewBadge({ children }: { children: string }) {
  return (
    <span className="bg-surface/90 backdrop-blur-sm px-3 py-1 rounded text-xs font-bold text-ink border border-outline-variant/40">
      {children}
    </span>
  );
}

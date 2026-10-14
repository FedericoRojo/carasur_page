"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { fetchAdminCatalog } from "@/lib/admin/api-client";
import type { Line } from "@/lib/cotizador/types";

export default function LineasPage() {
  const [lines, setLines] = useState<Line[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAdminCatalog()
      .then((catalog) => {
        if (active) {
          setLines(catalog.lines);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching lines:", err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      <AdminPageHeader
        title="Líneas"
        description="Administrá las líneas y su precio base en el cotizador."
        action={
          <Link href="/admin/lineas/nueva">
            <Button leadingIcon="add" className="px-4 py-3">
              Nueva línea
            </Button>
          </Link>
        }
      />
      {loading ? (
        <Card className="p-6 text-sm text-on-surface-variant">Cargando líneas...</Card>
      ) : (
        <div className="space-y-4">
          {lines.map((line) => (
            <Card key={line.id} className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-5">
              {line.photo ? (
                <Image
                  src={line.photo}
                  alt=""
                  width={128}
                  height={88}
                  className="h-24 w-full rounded-lg object-cover sm:h-20 sm:w-32"
                  unoptimized
                />
              ) : (
                <div className="flex h-24 w-full shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-surface-container text-xs text-on-surface-variant sm:h-20 sm:w-32">
                  <Icon name="add_photo_alternate" className="text-2xl" />
                  Sin foto
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-headline-sm text-xl font-semibold text-ink">{line.name}</h3>
                  <span
                    className={
                      line.active
                        ? "rounded bg-positive-surface px-2 py-1 text-xs font-bold text-positive-strong"
                        : "rounded bg-secondary-container px-2 py-1 text-xs font-bold text-secondary"
                    }
                  >
                    {line.active ? "Activa" : "Inactiva"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-on-surface-variant">{line.description || "Sin descripción cargada."}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-outline">
                  {line.pricePerDimension === null
                    ? "Precio a medida"
                    : `USD ${line.pricePerDimension.toLocaleString("es-AR")} / m²`}
                </p>
              </div>
              <Link href={`/admin/lineas/${line.id}`}>
                <Button variant="outline" leadingIcon="edit" className="px-3 py-2">
                  Editar
                </Button>
              </Link>
            </Card>
          ))}
          {lines.length === 0 && (
            <Card className="p-6 text-sm text-on-surface-variant">Todavía no hay líneas cargadas.</Card>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { use, useEffect, useState } from "react";
import { ExtraForm } from "@/components/admin/ExtraForm";
import { fetchAdminCatalog } from "@/lib/admin/api-client";
import type { Extra } from "@/lib/cotizador/types";

export default function ExtraDetailPage({ params }: PageProps<"/admin/extras/[id]">) {
  const { id } = use(params);
  const [extra, setExtra] = useState<Extra>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAdminCatalog()
      .then((catalog) => {
        if (active) {
          setExtra(catalog.extras.find((item) => item.id === id));
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading extra:", err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <main className="text-sm text-on-surface-variant">Cargando extra...</main>;
  if (!extra) return <main className="text-sm text-on-surface-variant">El extra no existe.</main>;
  return <ExtraForm extra={extra} />;
}

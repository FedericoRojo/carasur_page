"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AdminPageHeader } from "./AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createExtra, updateExtra } from "@/lib/admin/services";
import type { Extra, ExtraPriceType } from "@/lib/cotizador/types";

export function ExtraForm({ extra }: { extra?: Extra }) {
  const router = useRouter();
  const [title, setTitle] = useState(extra?.title ?? "");
  const [description, setDescription] = useState(extra?.description ?? "");
  const [photo, setPhoto] = useState(extra?.photo ?? "");
  const [price, setPrice] = useState(extra ? String(extra.price) : "");
  const [priceType, setPriceType] = useState<ExtraPriceType>(extra?.priceType ?? "fixed");
  const [active, setActive] = useState(extra?.active ?? true);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPrice = Number(price);
    if (!title.trim()) return toast.error("El título es obligatorio.");
    if (!description.trim()) return toast.error("La descripción es obligatoria.");
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) return toast.error("Ingresá un precio válido mayor o igual a cero.");
    try {
      const input = { title: title.trim(), description: description.trim(), photo: photo.trim() || undefined, price: parsedPrice, priceType, active };
      if (extra) updateExtra(extra.id, input); else createExtra(input);
      toast.success(extra ? "Extra actualizado." : "Extra creado.");
      router.back();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el extra.");
    }
  }
  return <div className="mx-auto max-w-4xl"><AdminPageHeader title={extra ? `Editar ${extra.title}` : "Nuevo extra"} description="Configurá un adicional disponible para las cotizaciones." /><Card className="p-5 sm:p-6"><form onSubmit={submit} className="space-y-5">
    <TextField label="Título" value={title} onChange={(event) => setTitle(event.target.value)} />
    <TextField label="Descripción" value={description} onChange={(event) => setDescription(event.target.value)} />
    <TextField label="Foto opcional (URL o path)" value={photo} onChange={(event) => setPhoto(event.target.value)} />
    <TextField label="Precio (USD)" type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} />
    <div className="space-y-1.5"><label htmlFor="extra-price-type" className="block text-sm font-semibold text-ink">Tipo de precio</label><select id="extra-price-type" value={priceType} onChange={(event) => setPriceType(event.target.value as ExtraPriceType)} className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary"><option value="fixed">Precio fijo</option><option value="per_m2">Precio por m²</option></select></div>
    <label className="flex items-center gap-3 text-sm font-semibold text-ink"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} className="rounded border-outline" /> Activo</label>
    <div className="flex flex-wrap gap-3"><Button type="submit" leadingIcon="save" className="px-4 py-3">Guardar extra</Button><Button type="button" variant="outline" onClick={() => router.back()} className="px-4 py-3">Cancelar</Button></div>
  </form></Card></div>;
}

"use client";

import { useState } from "react";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { getAdminCharacteristics, getAdminOptions } from "@/lib/admin/services";

export default function CaracteristicasPage() {
  const characteristics = getAdminCharacteristics();
  const options = getAdminOptions();
  const [selectedId, setSelectedId] = useState(characteristics[0]?.id ?? "");
  const selected = characteristics.find((item) => item.id === selectedId);
  const selectedOptions = options.filter((option) => option.characteristicId === selectedId);

  return (
    <div className="mx-auto max-w-6xl">
      <AdminPageHeader
        title="Características"
        description="Seleccioná una característica para administrar las opciones que el cliente puede elegir."
      />
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-2">
          <p className="px-3 pb-2 pt-2 text-xs font-bold uppercase tracking-wider text-outline">Características</p>
          <div className="space-y-1">
            {characteristics.map((characteristic) => {
              const active = characteristic.id === selectedId;
              const optionCount = options.filter((option) => option.characteristicId === characteristic.id).length;
              return (
                <button
                  key={characteristic.id}
                  type="button"
                  onClick={() => setSelectedId(characteristic.id)}
                  className={`flex w-full items-center justify-between rounded px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    active ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                  aria-pressed={active}
                >
                  <span className="font-semibold">{characteristic.title}</span>
                  <span className="text-xs font-bold">{optionCount}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          {selected ? (
            <>
              <div className="flex flex-col gap-3 border-b border-outline-variant/60 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-headline-sm text-2xl font-semibold text-ink">{selected.title}</h2>
                    <span className="rounded bg-positive-surface px-2 py-1 text-xs font-bold text-positive-strong">
                      {selected.active ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-on-surface-variant">{selected.description || "Sin descripción cargada."}</p>
                </div>
                <button type="button" className="flex items-center gap-2 self-start rounded border border-outline px-3 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary">
                  <Icon name="edit" className="text-lg" /> Editar
                </button>
              </div>
              <div className="mt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-ink">Opciones</h3>
                  <button type="button" className="flex items-center gap-1 rounded px-2 py-1 text-sm font-semibold text-primary-strong hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-primary">
                    <Icon name="add" className="text-lg" /> Nueva opción
                  </button>
                </div>
                <div className="space-y-2">
                  {selectedOptions.map((option) => (
                    <div key={option.id} className="flex items-center justify-between gap-4 rounded border border-outline-variant/60 px-4 py-3">
                      <div>
                        <p className="font-semibold text-ink">{option.title}</p>
                        <p className="mt-1 text-sm text-on-surface-variant">{option.description || "Sin descripción cargada."}</p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-outline">{option.active ? "Activa" : "Inactiva"}</span>
                    </div>
                  ))}
                  {selectedOptions.length === 0 && <p className="rounded bg-surface-container px-4 py-4 text-sm text-on-surface-variant">Todavía no hay opciones para esta característica.</p>}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-on-surface-variant">Seleccioná una característica.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

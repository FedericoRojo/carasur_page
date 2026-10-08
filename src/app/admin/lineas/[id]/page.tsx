"use client";

import { use, useEffect, useState } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LineForm } from "@/components/admin/LineForm";
import { AdminToggle } from "@/components/admin/AdminToggle";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  fetchAdminCatalog,
  setAdminLineActive,
  updateAdminLineRelations,
} from "@/lib/admin/api-client";
import type { Catalog, Id } from "@/lib/cotizador/types";

export default function LineaDetailPage({ params }: PageProps<"/admin/lineas/[id]">) {
  const { id } = use(params);
  const [catalog, setCatalog] = useState<Catalog>();
  const [editing, setEditing] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<Id, Id>>({});
  const [visibleOptions, setVisibleOptions] = useState<Record<Id, boolean>>({});
  const [selectedExtras, setSelectedExtras] = useState<Set<Id>>(new Set());
  const [saving, setSaving] = useState(false);

  const loadData = () => {
    fetchAdminCatalog()
      .then((next) => {
        setCatalog(next);
        const relations = next.lineCharacteristics.filter((item) => item.lineId === id);
        setSelectedOptions(
          Object.fromEntries(
            relations.map((item) => [
              next.options.find((option) => option.id === item.includedOptionId)?.characteristicId ?? "",
              item.includedOptionId,
            ]),
          ),
        );
        setVisibleOptions(
          Object.fromEntries(
            relations.map((item) => [
              next.options.find((option) => option.id === item.includedOptionId)?.characteristicId ?? "",
              item.showInCotizador,
            ]),
          ),
        );
        setSelectedExtras(
          new Set(next.lineExtras.filter((item) => item.lineId === id).map((item) => item.extraId)),
        );
      })
      .catch((err) => {
        console.error("Error loading catalog:", err);
      });
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (!catalog) return <main className="text-sm text-on-surface-variant">Cargando línea...</main>;
  const line = catalog.lines.find((item) => item.id === id);
  if (!line) return <main className="text-sm text-on-surface-variant">La línea no existe.</main>;
  if (editing) return <LineForm line={line} />;

  const saveRelations = async () => {
    setSaving(true);
    try {
      const featureRelations = Object.entries(selectedOptions)
        .filter(([, optionId]) => Boolean(optionId))
        .map(([characteristicId, includedOptionId]) => ({
          lineId: id,
          includedOptionId,
          showInCotizador: visibleOptions[characteristicId] ?? false,
        }));
      const extraRelations = [...selectedExtras].map((extraId) => ({ lineId: id, extraId }));

      await updateAdminLineRelations(id, featureRelations, extraRelations);
      toast.success("Configuración de la línea guardada.");
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la configuración.");
    } finally {
      setSaving(false);
    }
  };

  const relatedCharacteristicIds = new Set(
    catalog.lineCharacteristics
      .filter((relation) => relation.lineId === id)
      .map((relation) => catalog.options.find((option) => option.id === relation.includedOptionId)?.characteristicId)
      .filter((characteristicId): characteristicId is Id => Boolean(characteristicId)),
  );
  const availableCharacteristics = catalog.characteristics.filter(
    (characteristic) => characteristic.active || relatedCharacteristicIds.has(characteristic.id),
  );

  const toggleActive = async () => {
    try {
      await setAdminLineActive(id, !line.active);
      toast.success(line.active ? "Línea desactivada." : "Línea activada.");
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo cambiar el estado de la línea.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <AdminPageHeader
        title={line.name}
        description="Administrá los datos y las relaciones incluidas en esta línea."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" leadingIcon="edit" onClick={() => setEditing(true)} className="px-3 py-2">
              Editar datos
            </Button>
            {line.active ? (
              <AlertDialog.Root>
                <AlertDialog.Trigger asChild>
                  <Button variant="outline" leadingIcon="visibility_off" className="px-3 py-2">
                    Desactivar
                  </Button>
                </AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
                  <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-xl">
                    <AlertDialog.Title className="font-headline-sm text-xl font-semibold text-ink">
                      ¿Desactivar línea?
                    </AlertDialog.Title>
                    <AlertDialog.Description className="mt-2 text-sm text-on-surface-variant">
                      {line.name} dejará de estar disponible en el cotizador. Sus relaciones se conservarán.
                    </AlertDialog.Description>
                    <div className="mt-6 flex justify-end gap-3">
                      <AlertDialog.Cancel asChild>
                        <Button variant="outline" className="px-4 py-3">
                          Cancelar
                        </Button>
                      </AlertDialog.Cancel>
                      <AlertDialog.Action asChild>
                        <Button onClick={toggleActive} className="px-4 py-3">
                          Desactivar
                        </Button>
                      </AlertDialog.Action>
                    </div>
                  </AlertDialog.Content>
                </AlertDialog.Portal>
              </AlertDialog.Root>
            ) : (
              <Button variant="outline" leadingIcon="visibility" onClick={toggleActive} className="px-3 py-2">
                Activar
              </Button>
            )}
          </div>
        }
      />
      <div className="space-y-5">
        <Card className="p-5">
          <p className="text-sm text-on-surface-variant">{line.description || "Sin descripción cargada."}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-outline">
            {line.pricePerDimension === null
              ? "Precio a medida"
              : `USD ${line.pricePerDimension.toLocaleString("es-AR")} / m²`}{" "}
            · {line.active ? "Activa" : "Inactiva"}
          </p>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-headline-sm text-2xl font-semibold text-ink">Características incluidas</h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Elegí una opción por característica. Las asociaciones inactivas se conservan, pero no se ofrecen para nuevas configuraciones.
          </p>
          <div className="mt-5 space-y-4">
            {availableCharacteristics.map((characteristic) => {
              const currentId = selectedOptions[characteristic.id];
              const current = catalog.options.find((option) => option.id === currentId);
              const choices = catalog.options.filter(
                (option) => option.characteristicId === characteristic.id && (option.active || option.id === currentId),
              );
              return (
                <div key={characteristic.id} className="rounded-lg border border-outline-variant/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-ink">{characteristic.title}</h3>
                    {!characteristic.active && (
                      <span className="rounded bg-secondary-container px-2 py-1 text-xs font-bold text-secondary">
                        Característica inactiva
                      </span>
                    )}
                    {current && !current.active && (
                      <span className="rounded bg-secondary-container px-2 py-1 text-xs font-bold text-secondary">
                        Opción inactiva conservada
                      </span>
                    )}
                  </div>
                  <select
                    value={currentId ?? ""}
                    onChange={(event) =>
                      setSelectedOptions((previous) => ({ ...previous, [characteristic.id]: event.target.value }))
                    }
                    className="mt-3 w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink"
                  >
                    <option value="">Sin opción incluida</option>
                    {choices.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.title}
                        {!option.active ? " (inactiva)" : ""}
                      </option>
                    ))}
                  </select>
                  {currentId && (
                    <div className="mt-3">
                      <AdminToggle
                        checked={visibleOptions[characteristic.id] ?? false}
                        onChange={(checked) =>
                          setVisibleOptions((previous) => ({ ...previous, [characteristic.id]: checked }))
                        }
                        label="Mostrar en cotizador"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <Button leadingIcon="save" className="mt-5 px-4 py-3" onClick={saveRelations} disabled={saving}>
            {saving ? "Guardando..." : "Guardar características"}
          </Button>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-headline-sm text-2xl font-semibold text-ink">Extras incluidos</h2>
          <div className="mt-4 space-y-3">
            {catalog.extras.map((extra) => {
              const checked = selectedExtras.has(extra.id);
              return (
                <label
                  key={extra.id}
                  className={`flex items-start gap-3 rounded-lg border border-outline-variant/60 p-4 text-sm ${!extra.active ? "opacity-70" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!extra.active && !checked}
                    onChange={(event) =>
                      setSelectedExtras((previous) => {
                        const next = new Set(previous);
                        if (event.target.checked) next.add(extra.id);
                        else next.delete(extra.id);
                        return next;
                      })
                    }
                  />
                  <span>
                    <strong className="text-ink">{extra.title}</strong>
                    {!extra.active && (
                      <span className="ml-2 rounded bg-secondary-container px-2 py-1 text-xs font-bold text-secondary">
                        inactivo
                      </span>
                    )}
                    <span className="mt-1 block text-on-surface-variant">{extra.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <Button leadingIcon="save" className="mt-5 px-4 py-3" onClick={saveRelations} disabled={saving}>
            {saving ? "Guardando..." : "Guardar extras"}
          </Button>
        </Card>
      </div>
    </div>
  );
}

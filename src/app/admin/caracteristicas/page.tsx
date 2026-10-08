"use client";

import { useEffect, useState } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CharacteristicForm } from "@/components/admin/CharacteristicForm";
import { OptionForm } from "@/components/admin/OptionForm";
import { ConfirmActionDialog } from "@/components/admin/ConfirmActionDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  fetchAdminCatalog,
  setAdminCharacteristicActive,
  setAdminOptionActive,
} from "@/lib/admin/api-client";
import type { Catalog, Characteristic, Option } from "@/lib/cotizador/types";

export default function CaracteristicasPage() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [selectedId, setSelectedId] = useState("");
  const [editingCharacteristic, setEditingCharacteristic] = useState<Characteristic>();
  const [creatingCharacteristic, setCreatingCharacteristic] = useState(false);
  const [editingOption, setEditingOption] = useState<Option>();
  const [creatingOption, setCreatingOption] = useState(false);
  const [optionToDeactivate, setOptionToDeactivate] = useState<Option>();

  const refresh = () => {
    fetchAdminCatalog()
      .then((data) => {
        setCatalog(data);
        if (!selectedId && data.characteristics.length > 0) {
          setSelectedId(data.characteristics[0].id);
        }
      })
      .catch((err) => console.error("Error refreshing catalog:", err));
  };

  useEffect(() => {
    fetchAdminCatalog()
      .then((data) => {
        setCatalog(data);
        if (data.characteristics.length > 0) {
          setSelectedId((prev) => prev || data.characteristics[0].id);
        }
      })
      .catch((err) => console.error("Error loading catalog:", err));
  }, []);

  if (!catalog) {
    return <div className="mx-auto max-w-6xl p-6 text-sm text-on-surface-variant">Cargando características...</div>;
  }

  const selected = catalog.characteristics.find((item) => item.id === selectedId);

  if (creatingCharacteristic || editingCharacteristic) {
    return (
      <CharacteristicForm
        characteristic={editingCharacteristic}
        onSaved={(saved) => {
          refresh();
          setSelectedId(saved.id);
          setCreatingCharacteristic(false);
          setEditingCharacteristic(undefined);
        }}
      />
    );
  }

  if (!selected) {
    return (
      <div className="mx-auto max-w-6xl">
        <AdminPageHeader
          title="Características"
          description="Administrá las características y opciones del cotizador."
          action={
            <Button leadingIcon="add" className="px-4 py-3" onClick={() => setCreatingCharacteristic(true)}>
              Nueva característica
            </Button>
          }
        />
        <Card className="p-6 text-sm text-on-surface-variant">Todavía no hay características cargadas.</Card>
      </div>
    );
  }

  const options = catalog.options.filter((item) => item.characteristicId === selected.id);

  const toggleCharacteristic = async () => {
    try {
      await setAdminCharacteristicActive(selected.id, !selected.active);
      refresh();
      toast.success(selected.active ? "Característica desactivada." : "Característica activada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo actualizar la característica.");
    }
  };

  const toggleOption = async (option: Option) => {
    if (option.active) {
      setOptionToDeactivate(option);
      return;
    }
    try {
      await setAdminOptionActive(option.id, true);
      refresh();
      toast.success("Opción activada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo activar la opción.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <AdminPageHeader
        title="Características"
        description="Administrá las características y opciones que el cliente puede elegir."
        action={
          <Button leadingIcon="add" className="px-4 py-3" onClick={() => setCreatingCharacteristic(true)}>
            Nueva característica
          </Button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-2">
          <p className="px-3 pb-2 pt-2 text-xs font-bold uppercase tracking-wider text-outline">Características</p>
          <div className="space-y-1">
            {catalog.characteristics.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setEditingOption(undefined);
                  setCreatingOption(false);
                }}
                className={`flex w-full items-center justify-between rounded px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary ${item.id === selectedId ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"}`}
                aria-pressed={item.id === selectedId}
              >
                <span className="font-semibold">{item.title}</span>
                <span className="text-xs font-bold">
                  {catalog.options.filter((option) => option.characteristicId === item.id).length}
                </span>
              </button>
            ))}
          </div>
        </Card>
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-3 border-b border-outline-variant/60 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-headline-sm text-2xl font-semibold text-ink">{selected.title}</h2>
                <span
                  className={`rounded px-2 py-1 text-xs font-bold ${selected.active ? "bg-positive-surface text-positive-strong" : "bg-secondary-container text-secondary"}`}
                >
                  {selected.active ? "Activa" : "Inactiva"}
                </span>
              </div>
              <p className="mt-2 text-sm text-on-surface-variant">{selected.description || "Sin descripción cargada."}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                leadingIcon="edit"
                className="px-3 py-2"
                onClick={() => setEditingCharacteristic(selected)}
              >
                Editar
              </Button>
              <AlertDialog.Root>
                <AlertDialog.Trigger asChild>
                  <Button
                    variant="outline"
                    leadingIcon={selected.active ? "visibility_off" : "visibility"}
                    className="px-3 py-2"
                  >
                    {selected.active ? "Desactivar" : "Activar"}
                  </Button>
                </AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
                  <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-xl">
                    <AlertDialog.Title className="font-headline-sm text-xl font-semibold text-ink">
                      {selected.active ? "¿Desactivar característica?" : "¿Activar característica?"}
                    </AlertDialog.Title>
                    <AlertDialog.Description className="mt-2 text-sm text-on-surface-variant">
                      {selected.active
                        ? "Las relaciones existentes se conservarán."
                        : "Volverá a estar disponible para nuevas configuraciones."}
                    </AlertDialog.Description>
                    <div className="mt-6 flex justify-end gap-3">
                      <AlertDialog.Cancel asChild>
                        <Button variant="outline" className="px-4 py-3">
                          Cancelar
                        </Button>
                      </AlertDialog.Cancel>
                      <AlertDialog.Action asChild>
                        <Button onClick={toggleCharacteristic} className="px-4 py-3">
                          {selected.active ? "Desactivar" : "Activar"}
                        </Button>
                      </AlertDialog.Action>
                    </div>
                  </AlertDialog.Content>
                </AlertDialog.Portal>
              </AlertDialog.Root>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-ink">Opciones</h3>
              <Button
                variant="outline"
                leadingIcon="add"
                className="px-3 py-2"
                onClick={() => {
                  setCreatingOption(true);
                  setEditingOption(undefined);
                }}
              >
                Nueva opción
              </Button>
            </div>
            {creatingOption && (
              <OptionForm
                characteristicId={selected.id}
                onSaved={() => {
                  refresh();
                  setCreatingOption(false);
                }}
              />
            )}
            {editingOption && (
              <OptionForm
                characteristicId={selected.id}
                option={editingOption}
                onSaved={() => {
                  refresh();
                  setEditingOption(undefined);
                }}
              />
            )}
            <div className="space-y-2">
              {options.map((option) => (
                <div
                  key={option.id}
                  className="flex flex-col gap-3 rounded border border-outline-variant/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{option.title}</p>
                      <span
                        className={`rounded px-2 py-1 text-xs font-bold ${option.active ? "bg-positive-surface text-positive-strong" : "bg-secondary-container text-secondary"}`}
                      >
                        {option.active ? "Activa" : "Inactiva"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      {option.description || "Sin descripción cargada."}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      leadingIcon="edit"
                      className="px-3 py-2"
                      onClick={() => {
                        setEditingOption(option);
                        setCreatingOption(false);
                      }}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      leadingIcon={option.active ? "visibility_off" : "visibility"}
                      className="px-3 py-2"
                      onClick={() => toggleOption(option)}
                    >
                      {option.active ? "Desactivar" : "Activar"}
                    </Button>
                  </div>
                </div>
              ))}
              {options.length === 0 && (
                <p className="rounded bg-surface-container px-4 py-4 text-sm text-on-surface-variant">
                  Todavía no hay opciones para esta característica.
                </p>
              )}
            </div>
          </div>
          <ConfirmActionDialog
            open={Boolean(optionToDeactivate)}
            onOpenChange={(open) => {
              if (!open) setOptionToDeactivate(undefined);
            }}
            title="¿Desactivar opción?"
            description="La opción seguirá existiendo y sus relaciones actuales se conservarán."
            confirmLabel="Desactivar"
            onConfirm={async () => {
              if (optionToDeactivate) {
                try {
                  await setAdminOptionActive(optionToDeactivate.id, false);
                  refresh();
                  toast.success("Opción desactivada.");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "No se pudo desactivar la opción.");
                }
              }
              setOptionToDeactivate(undefined);
            }}
          />
        </Card>
      </div>
    </div>
  );
}

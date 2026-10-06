"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Button } from "@/components/ui/Button";

interface ConfirmActionDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ConfirmActionDialog({ open, title, description, confirmLabel, onOpenChange, onConfirm }: ConfirmActionDialogProps) {
  return <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
    <AlertDialog.Portal><AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/40" /><AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-xl"><AlertDialog.Title className="font-headline-sm text-xl font-semibold text-ink">{title}</AlertDialog.Title><AlertDialog.Description className="mt-2 text-sm text-on-surface-variant">{description}</AlertDialog.Description><div className="mt-6 flex justify-end gap-3"><AlertDialog.Cancel asChild><Button variant="outline" className="px-4 py-3">Cancelar</Button></AlertDialog.Cancel><AlertDialog.Action asChild><Button onClick={onConfirm} className="px-4 py-3">{confirmLabel}</Button></AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal>
  </AlertDialog.Root>;
}

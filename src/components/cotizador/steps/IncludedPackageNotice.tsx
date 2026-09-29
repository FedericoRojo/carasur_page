import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

interface IncludedPackageNoticeProps {
  lineName: string;
  includedItems: string[];
  onContinue: () => void;
}

/** Se muestra cuando la línea no tiene nada para personalizar: ya incluye todas las terminaciones. */
export function IncludedPackageNotice({ lineName, includedItems, onContinue }: IncludedPackageNoticeProps) {
  return (
    <Card className="p-8 text-center space-y-4">
      <div className="w-12 h-12 bg-primary-container text-primary-strong rounded-full mx-auto flex items-center justify-center">
        <Icon name="verified" className="text-2xl" />
      </div>
      <h3 className="font-headline-sm text-lg font-bold text-ink">Paquete Completo de Terminaciones Incluido</h3>
      <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
        Tu línea <strong>{lineName}</strong> ya incluye el paquete integral de máximas terminaciones:{" "}
        {includedItems.join(", ")}.
      </p>
      <div className="pt-2 flex justify-center">
        <Button className="px-6 py-2.5" onClick={onContinue}>
          Avanzar directamente a Extras
        </Button>
      </div>
    </Card>
  );
}

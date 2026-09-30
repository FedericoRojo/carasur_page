import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

interface SummaryActionsProps {
  onSendWhatsApp: () => void;
}

export function SummaryActions({ onSendWhatsApp }: SummaryActionsProps) {
  return (
    <div className="print:hidden">
      <Button
        variant="whatsapp"
        className="w-full max-w-md mx-auto py-4 px-6 shadow-md hover:shadow-lg"
        leading={<WhatsAppIcon className="w-5 h-5" />}
        onClick={onSendWhatsApp}
      >
        Enviar por WhatsApp
      </Button>
    </div>
  );
}

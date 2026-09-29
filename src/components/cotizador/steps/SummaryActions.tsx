import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

interface SummaryActionsProps {
  onSendWhatsApp: () => void;
}

export function SummaryActions({ onSendWhatsApp }: SummaryActionsProps) {
  return (
    <div className="pt-4 print:hidden">
      <Button className="w-full py-4 px-6 shadow-md hover:shadow-lg" onClick={onSendWhatsApp}>
        <WhatsAppIcon className="w-5 h-5 flex-shrink-0" />
        <span>Enviar por WhatsApp</span>
      </Button>
    </div>
  );
}

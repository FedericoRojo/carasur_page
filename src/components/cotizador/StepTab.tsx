import { cn } from "@/lib/cn";

export type StepStatus = "active" | "completed" | "upcoming";

const TAB_CLASSES: Record<StepStatus, string> = {
  active: "border-primary text-ink font-semibold",
  completed: "border-outline-variant text-ink font-medium",
  upcoming: "border-transparent text-on-surface-variant font-medium hover:text-ink",
};

const CIRCLE_CLASSES: Record<StepStatus, string> = {
  active: "bg-primary",
  completed: "bg-surface-container-highest text-ink",
  upcoming: "bg-surface-container-high text-on-surface-variant",
};

interface StepTabProps {
  number: number;
  label: string;
  status: StepStatus;
  onClick: () => void;
}

export function StepTab({ number, label, status, onClick }: StepTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={status === "active" ? "step" : undefined}
      aria-label={`Paso ${number}: ${label}`}
      className={cn(
        "flex items-center gap-2.5 pb-1 border-b-2 text-xs sm:text-sm whitespace-nowrap transition-colors",
        TAB_CLASSES[status],
      )}
    >
      <span
        className={cn(
          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
          CIRCLE_CLASSES[status],
        )}
      >
        {/* El número se cala sobre el círculo naranja: solo el paso activo. */}
        <span className={status === "active" ? "text-knockout-card" : undefined}>{number}</span>
      </span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

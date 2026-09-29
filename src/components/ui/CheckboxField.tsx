import { cn } from "@/lib/cn";

interface CheckboxFieldProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description: string;
  titleClassName?: string;
}

/** Checkbox con título clickeable y descripción secundaria. */
export function CheckboxField({ id, checked, onChange, title, description, titleClassName }: CheckboxFieldProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 text-primary border-outline-variant rounded focus:ring-primary"
      />
      <div>
        <label htmlFor={id} className={cn("font-bold text-ink cursor-pointer block", titleClassName ?? "text-sm")}>
          {title}
        </label>
        <p className="text-xs text-on-surface-variant mt-0.5">{description}</p>
      </div>
    </div>
  );
}

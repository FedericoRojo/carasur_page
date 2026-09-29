interface QuantityStepperProps {
  id: string;
  value: number;
  step: number;
  min: number;
  onChange: (value: number) => void;
}

/** Control compacto − / valor / + para cantidades numéricas. */
export function QuantityStepper({ id, value, step, min, onChange }: QuantityStepperProps) {
  return (
    <div className="flex items-center border border-outline-variant/60 rounded">
      <button
        type="button"
        className="px-3 py-1 hover:bg-surface-container text-sm font-bold"
        onClick={() => onChange(value - step)}
        aria-label="Restar"
      >
        -
      </button>
      <input
        id={id}
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(event) => onChange(Number.parseInt(event.target.value, 10))}
        className="w-16 text-center border-0 text-sm font-semibold py-1 focus:ring-0"
      />
      <button
        type="button"
        className="px-3 py-1 hover:bg-surface-container text-sm font-bold"
        onClick={() => onChange(value + step)}
        aria-label="Sumar"
      >
        +
      </button>
    </div>
  );
}

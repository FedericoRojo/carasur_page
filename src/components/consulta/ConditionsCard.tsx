const CONDITIONS = [
  "Los valores son orientativos y dependen de la tipología y características elegidas.",
  "No se necesita platea, lo único que se necesita para su instalación es que el terreno cuente con servicios de luz, agua y cloacas (puede ser también pozo o biodigestor).",
  "El costo de transporte e instalación suele representar entre un 10% y un 15% del valor final del proyecto.",
  "El plazo estimado de fabricación y entrega es de aproximadamente 4 meses.",
];


/** Condiciones comerciales del presupuesto: orientación de valores, Instalación, plazo de entrega. */
export function ConditionsCard() {
  return (
    <section className="bg-alert-surface border border-alert-border rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-alert-strong" />
        <h4 className="text-xs font-bold text-ink uppercase tracking-wider">Tené en cuenta</h4>
      </div>

      <ul className="space-y-2 text-xs text-on-surface-variant">
        {CONDITIONS.map((condition) => (
          <li key={condition} className="flex items-start gap-2">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-alert-strong flex-shrink-0" />
            <span className="leading-relaxed">{condition}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

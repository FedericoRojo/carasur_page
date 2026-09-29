# Cotizador Cara Sur Modular

Cotizador de módulos en 5 pasos (Línea → Dimensiones → Personalización → Extras → Resumen), migrado desde el prototipo `../code.html`.

```bash
npm run dev     # http://localhost:3000
npm test        # tests de la lógica de cotización (Vitest)
npm run lint
npm run build
```

## Cómo está organizado

| Carpeta | Qué contiene |
| --- | --- |
| `src/data/` | `seed.ts` (datos de ejemplo) y `catalog.ts` → `getCotizadorCatalog()`, **único punto de acceso a datos**. Al conectar la base solo cambia esta función. |
| `src/lib/cotizador/` | Lógica pura y testeable: `types.ts` (modelo), `selectors.ts`, `pricing.ts` (`calculateQuote`, única fuente de precios), `reducer.ts`, `quote-texts.ts`, `whatsapp.ts`. |
| `src/components/ui/` | Piezas visuales reutilizables del design system (Button, Card, Tag, PriceRow, …). |
| `src/components/cotizador/` | El cotizador: provider de estado, barra de pasos, un componente por paso y la barra lateral. |
| `src/config/site.ts` | Datos de contacto y WhatsApp. |
| `src/app/globals.css` | Tokens de color de la marca (naranja `primary`, texto `ink`, fondos crema/blanco), tipografía y espaciado en el `@theme` de Tailwind v4. |

## Modelo de datos

`LINE`, `CHARACTERISTIC`, `OPTION`, `LINE_CHARACTERISTIC`, `EXTRA`, `SURFACE_CONFIG`, más:

- `LINE_EXTRA (line_id, extra_id)`: extras incluidos de serie en una línea (ej. calefacción en Premium).
- `EXTRA.price_type`: `fixed` | `per_m2` (los extras por m² piden superficie; mín. 5, de a 5).

Reglas:

- Una característica con `show_in_cotizador = true` ofrece como mejora "a presupuestar" las demás opciones de esa característica.
- Una línea con `price_per_dimension = null` se muestra "A presupuestar".

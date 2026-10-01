import { parseCotizadorState } from "./parse-state";
import type { CotizadorState } from "./types";

/**
 * El paso 5 y la página de consulta son pantallas distintas, así que el estado del cotizador
 * tiene que sobrevivir el salto. Va a `sessionStorage` (no a la URL, que ya es larga, ni a
 * `localStorage`, que dejaría cotizaciones viejas dando vueltas entre visitas).
 *
 * Se relee con `parseCotizadorState`, o sea que pasa por la misma validación que el endpoint:
 * lo que quedó guardado nunca llega al cálculo sin limpiarse.
 */
const STORAGE_KEY = "cotizador:quote-state";

export function saveQuoteState(state: CotizadorState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sin storage (modo privado o cookies bloqueadas) el salto igual ocurre: `/consulta`
    // detecta que no hay cotización guardada y lo reenvía al cotizador.
  }
}

export function clearQuoteState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ver `saveQuoteState`.
  }
}

/**
 * Valor crudo del storage, para el `getSnapshot` de `useSyncExternalStore`. Es una cadena
 * (o `null`) a propósito: `useSyncExternalStore` exige una referencia estable y un objeto
 * recién creado en cada llamada provocaría un render infinito.
 */
export function readStoredQuoteState(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Estado ya validado, o `null` si no hay nada guardado o si lo guardado quedó corrupto. */
export function parseStoredQuoteState(raw: string | null): CotizadorState | null {
  if (!raw) return null;

  try {
    return parseCotizadorState(JSON.parse(raw));
  } catch {
    return null;
  }
}

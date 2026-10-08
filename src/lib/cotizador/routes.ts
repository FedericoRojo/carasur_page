export const COTIZADOR_PATH = "/cotizador";

/** Parámetro de la URL con el que la landing abre el cotizador con una línea ya elegida. */
export const LINE_PARAM = "linea";

/** "/cotizador" o, con línea, "/cotizador?linea=premium". */
export function cotizadorHref(lineSlug?: string): string {
  if (!lineSlug) return COTIZADOR_PATH;
  return `${COTIZADOR_PATH}?${new URLSearchParams({ [LINE_PARAM]: lineSlug })}`;
}

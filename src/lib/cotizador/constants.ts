/** Configuración de los m² de extras cotizados por superficie (ej. deck). */
export const EXTRA_AREA = {
  initial: 15,
  min: 5,
  increment: 5,
} as const;

/** Cantidad de medidas predeterminadas que se ofrecen en el paso de dimensiones. */
export const AREA_PRESETS_COUNT = 10;

/** Superficie con la que arranca el cotizador (se respeta el mínimo configurado). */
export const INITIAL_AREA = 50;

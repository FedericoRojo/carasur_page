const numberFormatter = new Intl.NumberFormat("es-AR");

/** 75000 → "U$D 75.000" */
export function formatUsd(amount: number): string {
  return `U$D ${numberFormatter.format(amount)}`;
}

/** 75000 → "$75.000 USD" (formato de los totales destacados). */
export function formatUsdTotal(amount: number): string {
  return `$${numberFormatter.format(amount)} USD`;
}

/** 50 → "50 m²" */
export function formatArea(area: number): string {
  return `${area} m²`;
}

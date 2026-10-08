/**
 * Topes de las galerías. Con 5 MB por imagen como máximo, 60 obras + 30 planos ocupan a lo sumo
 * ~450 MB de R2 (el plan gratuito incluye 10 GB) y la landing lee menos de 100 filas de D1 por visita.
 */
export const GALLERY_LIMITS = { obra: 60, plano: 30 } as const;

export const GALLERY_TITLE_MAX = 120;
export const GALLERY_DESCRIPTION_MAX = 600;

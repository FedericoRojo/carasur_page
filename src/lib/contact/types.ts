/**
 * Modelo del formulario de la página de consulta. Es lo único que viaja del navegador al
 * servidor, así que `validate.ts` lo vuelve a construir campo por campo en vez de confiar
 * en el objeto recibido.
 */

/** Tope del campo de comentarios: evita que un envío abusivo arrastre un cuerpo enorme. */
export const COMMENTS_MAX_LENGTH = 2000;

export interface ContactFormData {
  fullName: string;
  phone: string;
  email: string;
  comments: string;
}

/** Si el cliente ya tiene terreno y, en ese caso, dónde está. */
export interface LandInfo {
  hasLand: boolean;
  /** Localidad o barrio; vacío cuando no tiene terreno. */
  locality: string;
}

export const EMPTY_CONTACT_FORM: ContactFormData = {
  fullName: "",
  phone: "",
  email: "",
  comments: "",
};

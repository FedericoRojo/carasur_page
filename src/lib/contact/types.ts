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

export const EMPTY_CONTACT_FORM: ContactFormData = {
  fullName: "",
  phone: "",
  email: "",
  comments: "",
};

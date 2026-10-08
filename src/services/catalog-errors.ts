/** Error de negocio del catálogo admin; `status` es el código HTTP que corresponde. */
export class CatalogError extends Error {
  constructor(public readonly status: 400 | 404 | 409 | 415, message: string) {
    super(message);
  }
}

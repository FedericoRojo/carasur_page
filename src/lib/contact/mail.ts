import "server-only";

import { siteConfig } from "@/config/site";
import type { ContactEmailContent } from "./quote-email";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface MailTransport {
  apiKey: string;
  /** Remitente: tiene que ser un dominio verificado en Resend, no la casilla de Gmail. */
  from: string;
  to: string;
}

/**
 * Configuración del envío, leída del entorno en cada request (en desarrollo puede cambiar
 * sin reiniciar). `null` cuando falta `RESEND_API_KEY` o `MAIL_FROM`: es la señal de que
 * el despliegue todavía no está dado de alta, no un error del cliente.
 */
export function getMailTransport(): MailTransport | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) return null;

  return { apiKey, from, to: process.env.MAIL_TO?.trim() || siteConfig.contact.inquiryEmail };
}

export interface SendResult {
  ok: boolean;
  /** Motivo del rechazo, para el log del servidor. No se le muestra al cliente. */
  detail?: string;
}

/**
 * Envía el email con la API de Resend por `fetch`, sin sumar dependencias.
 * `replyTo` es el email del cliente: así responder al mensaje llega directo a su casilla.
 */
export async function sendContactEmail(
  transport: MailTransport,
  { subject, text, html }: ContactEmailContent,
  replyTo: string,
): Promise<SendResult> {
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${transport.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: transport.from,
      to: [transport.to],
      reply_to: replyTo,
      subject,
      // Con las dos versiones, cada cliente de correo muestra la que puede.
      text,
      html,
    }),
  });

  if (response.ok) return { ok: true };

  const detail = await readErrorDetail(response);
  console.error(`[contacto] Resend rechazó el envío (${response.status}): ${detail}`);
  return { ok: false, detail };
}

async function readErrorDetail(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "message" in body) {
      return String((body as { message: unknown }).message);
    }
    return JSON.stringify(body);
  } catch {
    return response.statusText;
  }
}

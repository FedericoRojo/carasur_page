"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { Icon } from "@/components/ui/Icon";
import { TextArea } from "@/components/ui/TextArea";
import { TextField } from "@/components/ui/TextField";
import { Turnstile, type TurnstileHandle } from "@/components/ui/Turnstile";
import { TURNSTILE_ACTIONS } from "@/config/turnstile";
import { EMPTY_CONTACT_FORM, COMMENTS_MAX_LENGTH, type ContactFormData } from "@/lib/contact/types";
import { validateContactForm, type ContactErrors } from "@/lib/contact/validate";
import { formatArea } from "@/lib/cotizador/format";
import { calculateQuote } from "@/lib/cotizador/pricing";
import { getSummaryTotalText } from "@/lib/cotizador/quote-texts";
import { parseStoredQuoteState, readStoredQuoteState } from "@/lib/cotizador/session";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";
import { lineTitle } from "@/lib/cotizador/selectors";
import type { Catalog } from "@/lib/cotizador/types";
import { ConditionsCard } from "./ConditionsCard";

/**
 * Nada escribe en el storage mientras esta página está montada, así que no hay nada a lo que
 * suscribirse: alcanza con leer el snapshot al montar y en cada commit de React.
 */
const noSubscribe = () => () => {};

type Status = "idle" | "sending" | "sent";

interface ConsultaFormProps {
  catalog: Catalog;
}

/** Errores que devuelve el endpoint, ya en el mismo formato que los del cliente. */
interface ApiResponse {
  ok?: boolean;
  message?: string;
  errors?: ContactErrors;
}

/**
 * Datos del cliente para que le enviemos la propuesta. La cotización no viaja en la URL ni se
 * reescribe: se lee la que el paso 5 dejó guardada y se vuelve a calcular con el catálogo, igual
 * que hará el servidor para armar el email.
 */
export function ConsultaForm({ catalog }: ConsultaFormProps) {
  // `undefined` es el snapshot del servidor: se dibuja antes de saber si hay cotización guardada.
  const rawState = useSyncExternalStore<string | null | undefined>(
    noSubscribe,
    readStoredQuoteState,
    () => undefined,
  );
  const state = useMemo(() => parseStoredQuoteState(rawState ?? null), [rawState]);

  const [data, setData] = useState<ContactFormData>(EMPTY_CONTACT_FORM);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hasLand, setHasLand] = useState(false);
  const [locality, setLocality] = useState("");
  // `locality` no es un campo de `ContactFormData`, así que su error vive aparte del mapa general.
  const [localityError, setLocalityError] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const quote = useMemo(() => (state ? calculateQuote(catalog, state) : null), [catalog, state]);

  function update<K extends keyof ContactFormData>(field: K, value: ContactFormData[K]) {
    setData((current) => ({ ...current, [field]: value }));
    // El error del campo se borra al corregirlo: si no, queda marcando algo que ya se resolvió.
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    setSubmitError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateContactForm(data);
    // Si tiene terreno, la ubicación es obligatoria: sin no sabemos dónde es el trabajo.
    const missingLocality = hasLand && !locality.trim();
    setLocalityError(missingLocality ? "Ingresá la localidad o barrio del terreno." : null);

    if (Object.keys(validation).length > 0 || missingLocality) {
      setErrors(validation);
      return;
    }

    if (!turnstileToken) {
      setSubmitError("Esperá a que termine la verificación de seguridad.");
      return;
    }

    setStatus("sending");
    setSubmitError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: data,
          state,
          hasLand: hasLand ? "si" : "no",
          locality: hasLand ? locality.trim() : "",
          turnstileToken,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as ApiResponse;

      if (!response.ok) {
        // El endpoint devuelve los errores por campo cuando los hay: se pintan donde corresponde.
        if (body.errors && Object.keys(body.errors).length > 0) setErrors(body.errors);
        setSubmitError(body.message ?? "No pudimos enviar tu consulta. Intentá de nuevo.");
        // El token de Turnstile es de un solo uso: el reintento necesita uno nuevo.
        turnstileRef.current?.reset();
        setStatus("idle");
        return;
      }

      // La cotización guardada no se borra: mientras dure la pestaña sirve para que el cliente
      // pueda volver al resumen con el mismo presupuesto.
      setStatus("sent");
    } catch {
      setSubmitError("No pudimos enviar tu consulta. Revisá tu conexión e intentá de nuevo.");
      turnstileRef.current?.reset();
      setStatus("idle");
    }
  }

  return (
    <main className="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="text-center space-y-2">
          <span className="font-label-caps text-label-caps text-on-surface-variant block uppercase">
            Último paso
          </span>
          <h1 className="font-headline-md text-3xl font-bold text-ink">Envianos tu consulta</h1>
          <p className="text-sm text-on-surface-variant">
            Dejanos tus datos y te contactamos para avanzar con la propuesta.
          </p>
        </header>

        {rawState === undefined ? null : !quote ? (
          <MissingQuote />
        ) : status === "sent" ? (
          <>
            <SentConfirmation totalText={getSummaryTotalText(quote).amount} />
            <BackToQuoteButton />
          </>
        ) : (
          <>
            <BackToQuoteButton />

            <QuoteSummary quote={quote} />

            <Card className="p-6 space-y-6">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Nombre y apellido"
                    name="fullName"
                    value={data.fullName}
                    onChange={(event) => update("fullName", event.target.value)}
                    autoComplete="name"
                    error={errors.fullName}
                  />
                  <TextField
                    label="Teléfono / WhatsApp"
                    name="phone"
                    type="tel"
                    value={data.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    autoComplete="tel"
                    placeholder="+54 9 11 1234-5678"
                    error={errors.phone}
                  />
                </div>

                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={data.email}
                  onChange={(event) => update("email", event.target.value)}
                  autoComplete="email"
                  hint="Te respondemos a esta casilla."
                  error={errors.email}
                />

                <div className="space-y-4">
                  <CheckboxField
                    id="has-land"
                    checked={hasLand}
                    onChange={(checked) => {
                      setHasLand(checked);
                      // Sin terreno no hay ubicación: limpiar para no arrastrar un dato viejo.
                      if (!checked) {
                        setLocality("");
                        setLocalityError(null);
                      }
                      setSubmitError(null);
                    }}
                    title="¿Tenés terreno?"
                    description="Si ya tenés el terreno donde querés instalar, contanos dónde está."
                  />
                  {hasLand && (
                    <TextField
                      label="¿Dónde está el terreno?"
                      name="locality"
                      value={locality}
                      onChange={(event) => {
                        setLocality(event.target.value);
                        setLocalityError(null);
                        setSubmitError(null);
                      }}
                      placeholder="Localidad o barrio"
                      error={localityError ?? undefined}
                    />
                  )}
                </div>

                <TextArea
                  name="comments"
                  label="Comentarios o consulta adicional"
                  value={data.comments}
                  onChange={(value) => update("comments", value)}
                  maxLength={COMMENTS_MAX_LENGTH}
                  placeholder="Contanos si tenés planos, plazos o alguna condición del terreno que condicione el proyecto."
                  hint="Opcional."
                />

                <Turnstile ref={turnstileRef} action={TURNSTILE_ACTIONS.contact} onTokenChange={setTurnstileToken} />

                {submitError && (
                  <p role="alert" className="flex items-start gap-2 text-sm text-alert-strong">
                    <Icon name="error" className="text-xl flex-shrink-0" />
                    {submitError}
                  </p>
                )}

                <Button
                  type="submit"
                  leadingIcon="send"
                  disabled={status === "sending"}
                  className="w-full max-w-md mx-auto py-4 px-6 shadow-md hover:shadow-lg"
                >
                  {status === "sending" ? "Enviando…" : "Enviar consulta"}
                </Button>
              </form>
            </Card>
          </>
        )}

        <ConditionsCard />
      </div>
    </main>
  );
}

/**
 * Vuelta al cotizador con la misma cotización: la cinta queda guardada en `sessionStorage`
 * (de eso se ocupa el botón del paso 5) y el provider la recupera al montar, con el paso 5
 * como estaba. Si la línea guardada ya no existe, el reducer la deja en la inicial.
 */
function BackToQuoteButton() {
  return (
    <div className="flex justify-center print:hidden">
      <Link href={COTIZADOR_PATH}>
        <Button variant="outline" leadingIcon="arrow_back" className="px-6 py-2.5">
          Volver al cotizador
        </Button>
      </Link>
    </div>
  );
}

/** Recapitula la cotización que se va a adjuntar al email, para que el cliente la confirme. */
function QuoteSummary({ quote }: { quote: ReturnType<typeof calculateQuote> }) {
  const total = getSummaryTotalText(quote);

  return (
    <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-positive-surface border-positive-border">
      <div>
        <span className="font-label-caps text-xs text-positive-strong block uppercase tracking-wider">
          Tu cotización
        </span>
        <p className="font-headline-sm text-xl font-bold text-ink">
          {lineTitle(quote.line)} · {formatArea(quote.area)}
        </p>
        <p className="text-xs text-on-surface-variant">Se envía junto a tu consulta.</p>
      </div>
      <div className="sm:text-right">
        <span className="font-label-caps text-xs text-on-surface-variant block uppercase tracking-wider">
          Total estimado
        </span>
        <p className="font-headline-md text-2xl font-bold text-ink">{total.amount}</p>
      </div>
    </Card>
  );
}

/** Se llega a `/consulta` sin pasar por el cotizador: no hay nada que enviar. */
function MissingQuote() {
  return (
    <Card className="p-8 text-center space-y-4">
      <div className="w-12 h-12 bg-primary-container text-primary-strong rounded-full mx-auto flex items-center justify-center">
        <Icon name="edit_note" className="text-2xl" />
      </div>
      <h2 className="font-headline-sm text-lg font-bold text-ink">No encontramos tu cotización</h2>
      <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
        Para mandarte la propuesta necesitamos la configuración que armaste. Volvé al cotizador y
        dejala lista antes de seguir.
      </p>
      <Link href={COTIZADOR_PATH}>
        <Button icon="arrow_forward" className="px-8 py-3.5 mx-auto">
          Ir al cotizador
        </Button>
      </Link>
    </Card>
  );
}

/** Reemplaza al formulario cuando la consulta ya fue enviada. */
function SentConfirmation({ totalText }: { totalText: string }) {
  return (
    <Card className="p-8 text-center space-y-4 border-positive-border bg-positive-surface">
      <div className="w-12 h-12 bg-positive-strong text-surface-container-lowest rounded-full mx-auto flex items-center justify-center">
        <Icon name="check" className="text-2xl" />
      </div>
      <h2 className="font-headline-sm text-lg font-bold text-ink">Recibimos tu consulta</h2>
      <p className="text-sm text-positive-strong max-w-lg mx-auto">
        Gracias por escribirnos. Ya tenemos tu cotización ({totalText}) y nos vamos a contactar para
        avanzar con la propuesta.
      </p>
    </Card>
  );
}

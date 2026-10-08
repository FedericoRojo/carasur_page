"use client";

import Script from "next/script";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

import { TURNSTILE_SITE_KEY } from "@/config/turnstile";

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileHandle {
  /** Pide un token nuevo: hay que llamarlo después de cada envío fallido (los tokens son de un solo uso). */
  reset(): void;
}

interface TurnstileProps {
  action: string;
  /** Recibe el token cuando el visitante pasa la verificación, y `null` cuando vence o falla. */
  onTokenChange: (token: string | null) => void;
  ref?: Ref<TurnstileHandle>;
}

/** Widget de Cloudflare Turnstile en modo Managed: la mayoría de los visitantes no tiene que hacer nada. */
export function Turnstile({ action, onTokenChange, ref }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  });

  useEffect(() => {
    const api = window.turnstile;
    const container = containerRef.current;
    if (!ready || !api || !container) return;

    const widgetId = api.render(container, {
      sitekey: TURNSTILE_SITE_KEY,
      action,
      language: "es",
      callback: (token: string) => onTokenChangeRef.current(token),
      "expired-callback": () => onTokenChangeRef.current(null),
      "error-callback": () => onTokenChangeRef.current(null),
    });
    widgetIdRef.current = widgetId;
    return () => {
      api.remove(widgetId);
      widgetIdRef.current = null;
    };
  }, [ready, action]);

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        onTokenChangeRef.current(null);
        if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
      },
    }),
    [],
  );

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={containerRef} className="flex justify-center" />
    </>
  );
}

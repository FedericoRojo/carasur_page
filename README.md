# Cotizador Cara Sur Modular

Cotizador de módulos en 5 pasos (Línea → Dimensiones → Personalización → Extras → Resumen), migrado desde el prototipo `../code.html`.

```bash
npm run dev     # http://localhost:3000
npm test        # tests de la lógica de cotización (Vitest)
npm run lint
npm run build
```

## Cómo está organizado

| Carpeta | Qué contiene |
| --- | --- |
| `src/data/` | `seed.ts` (datos de ejemplo) y `catalog.ts` → `getCotizadorCatalog()`, **único punto de acceso a datos**. Al conectar la base solo cambia esta función. |
| `src/lib/cotizador/` | Lógica pura y testeable: `types.ts` (modelo), `selectors.ts`, `pricing.ts` (`calculateQuote`, única fuente de precios), `reducer.ts`, `quote-texts.ts`, `parse-state.ts`, `session.ts`, `whatsapp.ts`. |
| `src/lib/contact/` | Consulta: `types.ts` (modelo del formulario), `validate.ts` (parseo y validación), `quote-email.ts` (arma el email con la cotización) y `mail.ts` (envío con Resend, `server-only`). |
| `src/app/api/contact/` | `POST` que valida el formulario, recalcula la cotización con el catálogo y manda el email. |
| `src/app/consulta/` | Página de cierre (fuera del cotizador): formulario de contacto y condiciones. |
| `src/components/ui/` | Piezas visuales reutilizables del design system (Button, Card, Tag, PriceRow, …). |
| `src/components/cotizador/` | El cotizador: provider de estado, barra de pasos, un componente por paso y la barra lateral. |
| `src/components/consulta/` | La página de consulta: formulario, resumen de la cotización y "Tené en cuenta". |
| `src/config/site.ts` | Datos de contacto. |
| `src/app/globals.css` | Tokens de color de la marca (naranja `primary`, texto `ink`, fondos crema/blanco), tipografía y espaciado en el `@theme` de Tailwind v4. |

## Cierre: del presupuesto a la consulta (`/consulta`)

El paso 5 termina con el total estimado y un botón que lleva a `/consulta`, que es donde están los
datos del cliente (nombre, teléfono, email y comentarios) y las condiciones de "Tené en cuenta".

Como el salto cambia de ruta, el paso 5 deja el estado del cotizador en `sessionStorage`
(`lib/cotizador/session.ts`) y `/consulta` lo relee para mostrar el resumen y mandarlo. El botón
"Volver al cotizador" aprovecha lo mismo: al volver, el `CotizadorProvider` recupera el estado
guardado (`useEffect` + acción `restore` del reducer) y el usuario cae en el paso 5 con su
cotización intacta. El cliente manda sus datos y ese estado a `POST /api/contact`; el servidor
**vuelve a calcular la cotización con el catálogo**, así que ningún importe del email depende de
lo que venga del navegador, y lo envía a `carasurmodular@gmail.com` con `reply_to` del email del
cliente.

Hace falta configurar dos variables de entorno (ver `.env.example`):

- `RESEND_API_KEY`: API key de Resend.
- `MAIL_FROM`: remitente. Tiene que ser un dominio **verificado en Resend**; la casilla de
  Gmail no puede ser remitente porque no se puede verificar con registros DNS.

Sin esas variables el endpoint responde 503 y el formulario muestra un mensaje para que el
cliente escriba al email de contacto.

## Protección contra abuso (rate limiting)

Cloudflare Turnstile verifica que la request venga de un humano o de un navegador real, pero no
limita cuántas veces lo hace. Por eso hay que sumar un límite por IP en el borde, en el panel de
Cloudflare (no en el código ni en `wrangler.toml`). Los endpoints a proteger son:

- `/api/contact`: cada envío manda un email por Resend, así que un abuso gasta la cuota.
- `/api/admin/session`: el login del admin, para frenar la fuerza bruta de contraseñas.

Pasos (la ubicación exacta del menú puede variar según la versión del panel):

1. Entrar a [dash.cloudflare.com](https://dash.cloudflare.com) y elegir la zona (dominio) del sitio.
2. Ir a **Security → WAF → Rate limiting rules** y tocar **Create rule**.
3. Crear una regla para la consulta:
   - **Name:** `Consulta contacto`
   - **If incoming requests match:** `(http.request.uri.path eq "/api/contact" and http.request.method eq "POST")`
   - **Characteristics:** IP.
   - **Period:** 1 minute (o 10 seconds, si el plan no permite más).
   - **Requests:** 5 (ajustar según el uso real).
   - **Action:** Block, con duración de 10 minutes.
4. Crear otra regla para el login:
   - **Name:** `Login admin`
   - **If incoming requests match:** `(http.request.uri.path eq "/api/admin/session" and http.request.method eq "POST")`
   - **Characteristics:** IP.
   - **Period:** 1 minute (o 10 seconds).
   - **Requests:** 5.
   - **Action:** Block, con duración de 10 minutes.
5. Guardar y deployar. Para probarlo, mandar más requests que el límite desde la misma IP y verificar
   que Cloudflare responde 429 (o la página de bloqueo) y que, después del tiempo de bloqueo, vuelve
   a funcionar.

Notas:

- Los planes gratuitos tienen menos reglas y periodos más cortos que los pagos. Si el plan no
  alcanza, el límite se puede resolver con el binding `ratelimit` de Workers, pero eso implica
  código y no está hecho.
- Si una IP legítima se bloquea por error (por ejemplo, una oficina con una sola IP), se puede
  quitar o subir el límite desde la misma pantalla de reglas.

## Modelo de datos

`LINE`, `CHARACTERISTIC`, `OPTION`, `LINE_CHARACTERISTIC`, `EXTRA`, `SURFACE_CONFIG`, más:

- `LINE_EXTRA (line_id, extra_id)`: extras incluidos de serie en una línea (ej. calefacción en Premium).
- `EXTRA.price_type`: `fixed` | `per_m2` (los extras por m² piden superficie; mín. 5, de a 5).

Reglas:

- Una característica con `show_in_cotizador = true` ofrece como mejora "a presupuestar" las demás opciones de esa característica.
- Una línea con `price_per_dimension = null` se muestra "A presupuestar".

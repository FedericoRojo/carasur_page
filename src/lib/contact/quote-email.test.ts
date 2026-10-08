import { describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { calculateQuote } from "@/lib/cotizador/pricing";
import { cotizadorReducer, createInitialState, type CotizadorAction } from "@/lib/cotizador/reducer";
import { buildContactEmail } from "./quote-email";
import type { ContactFormData, LandInfo } from "./types";

const contact: ContactFormData = {
  fullName: "Ana Gómez",
  phone: "+54 9 11 1234-5678",
  email: "ana@example.com",
  comments: "Tengo planos del terreno.",
};

const noLand: LandInfo = { hasLand: false, locality: "" };

function quoteAfter(...actions: CotizadorAction[]) {
  const state = actions.reduce(
    (current, action) => cotizadorReducer(seedCatalog, current, action),
    createInitialState(seedCatalog),
  );
  return calculateQuote(seedCatalog, state);
}

describe("buildContactEmail — texto plano", () => {
  it("pone la consulta del cliente arriba y la cotización abajo", () => {
    const { subject, text } = buildContactEmail(contact, noLand, quoteAfter());

    expect(subject).toBe("Consulta de Ana Gómez — Línea Premium de 50 m²");
    expect(text).toContain("Nombre y apellido: Ana Gómez");
    expect(text).toContain("Teléfono / WhatsApp: +54 9 11 1234-5678");
    expect(text).toContain("Email: ana@example.com");
    expect(text.indexOf("Nombre y apellido")).toBeLessThan(text.indexOf("PROYECTO MODULAR"));
  });

  it("informa si el cliente tiene terreno y dónde", () => {
    expect(buildContactEmail(contact, noLand, quoteAfter()).text).toContain("Terreno: Todavía no");
    expect(buildContactEmail(contact, { hasLand: true, locality: "Pilar" }, quoteAfter()).text).toContain(
      "Terreno: Sí — Pilar",
    );
  });

  it("sigue las secciones del resumen del paso 5, con el detalle completo", () => {
    const { text } = buildContactEmail(contact, noLand, quoteAfter({ type: "toggleExtra", extraId: "deck", checked: true }));

    expect(text).toContain("PROYECTO MODULAR CARA SUR: Línea Premium — 50 m² cubiertos");
    expect(text).toContain("1. Modelo base: Línea Premium (50 m² × U$D 1.500) = U$D 75.000");
    expect(text).toContain("Deck exterior (15 m² a U$D 150/m²) — U$D 2.250");
    expect(text).toContain("Aislación termoacústica reforzada");
    expect(text).toContain("4. Baños: ");
    expect(text).toContain("TOTAL ESTIMADO: $77.250 USD.");
  });

  it("lista las personalizaciones que quedaron pendientes de presupuesto", () => {
    // En Essence el DVH es una mejora a presupuestar; en Premium ya viene de serie.
    const { text } = buildContactEmail(
      contact,
      noLand,
      quoteAfter(
        { type: "selectLine", lineId: "essence" },
        { type: "selectFeatureOption", characteristicId: "vidriado", optionId: "vidrio-dvh" },
      ),
    );

    expect(text).toContain("5. Ítems a presupuestar:\n  - Doble Vidriado Hermético (DVH)");
  });

  it("omite la sección de comentarios si el cliente no escribió nada", () => {
    expect(buildContactEmail({ ...contact, comments: "" }, noLand, quoteAfter()).text).not.toContain("COMENTARIOS");
  });

  it("lista 'ninguno' en vez de dejar la línea en blanco", () => {
    const { text } = buildContactEmail(contact, noLand, quoteAfter());

    expect(text).toContain("5. Ítems a presupuestar:\n  (ninguno)");
  });
});

describe("buildContactEmail — HTML", () => {
  it("replica las secciones y el total del resumen", () => {
    const { html } = buildContactEmail(contact, noLand, quoteAfter({ type: "toggleExtra", extraId: "deck", checked: true }));

    for (const heading of [
      "Proyecto Modular Cara Sur",
      "1. Modelo Base",
      "2. Adicionales con precio cotizado",
      "3. Equipamiento de serie incluido",
      "4. Baños",
      "5. Ítems a Presupuestar",
      "Total Estimado en Dólares (USD)",
    ]) {
      expect(html).toContain(heading);
    }
    expect(html).toContain("Línea Premium — 50 m² cubiertos");
    expect(html).toContain("U$D 2.250");
    expect(html).toContain("$77.250 USD");
  });

  it("incluye links para responder por teléfono, WhatsApp y email", () => {
    const { html } = buildContactEmail(contact, { hasLand: true, locality: "Pilar" }, quoteAfter());

    expect(html).toContain('href="tel:+5491112345678"');
    expect(html).toContain('href="https://wa.me/5491112345678"');
    expect(html).toContain('href="mailto:ana@example.com"');
    expect(html).toContain("Sí — Pilar");
  });

  it("escapa todo lo que escribe el cliente", () => {
    const { html } = buildContactEmail(
      { ...contact, fullName: '<script>alert("x")</script>', comments: "línea 1\n<b>línea 2</b>" },
      { hasLand: true, locality: "<img src=x onerror=alert(1)>" },
      quoteAfter(),
    );

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<b>línea 2</b>");
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).toContain("línea 1<br>&lt;b&gt;línea 2&lt;/b&gt;");
  });

  it("omite el bloque de comentarios si no hay", () => {
    expect(buildContactEmail({ ...contact, comments: "" }, noLand, quoteAfter()).html).not.toContain("Comentarios del cliente");
  });
});

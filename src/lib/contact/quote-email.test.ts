import { describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { calculateQuote } from "@/lib/cotizador/pricing";
import { cotizadorReducer, createInitialState, type CotizadorAction } from "@/lib/cotizador/reducer";
import { buildContactEmail } from "./quote-email";
import type { ContactFormData } from "./types";

const contact: ContactFormData = {
  fullName: "Ana Gómez",
  phone: "+54 9 11 1234-5678",
  email: "ana@example.com",
  comments: "Tengo planos del terreno.",
};

function quoteAfter(...actions: CotizadorAction[]) {
  const state = actions.reduce(
    (current, action) => cotizadorReducer(seedCatalog, current, action),
    createInitialState(seedCatalog),
  );
  return calculateQuote(seedCatalog, state);
}

describe("buildContactEmail", () => {
  it("pone la consulta del cliente arriba y la cotización abajo", () => {
    const { subject, text } = buildContactEmail(contact, quoteAfter());

    expect(subject).toBe("Consulta de Ana Gómez — Línea Premium de 50 m²");
    expect(text).toContain("Nombre y apellido: Ana Gómez");
    expect(text).toContain("Teléfono / WhatsApp: +54 9 11 1234-5678");
    expect(text).toContain("Email: ana@example.com");
  });

  it("lleva el detalle completo de la cotización", () => {
    const { text } = buildContactEmail(contact, quoteAfter({ type: "toggleExtra", extraId: "deck", checked: true }));

    expect(text).toContain("Línea: Línea Premium");
    expect(text).toContain("Superficie: 50 m²");
    expect(text).toContain("Cálculo base: Línea Premium (50 m² × U$D 1.500) = U$D 75.000");
    expect(text).toContain("Deck exterior (15 m²) — U$D 2.250");
    expect(text).toContain("Aislación termoacústica reforzada");
    expect(text).toContain("Total estimado: $77.250 USD.");
  });

  it("lista las personalizaciones que quedaron pendientes de presupuesto", () => {
    // En Essence el DVH es una mejora a presupuestar; en Premium ya viene de serie.
    const { text } = buildContactEmail(
      contact,
      quoteAfter(
        { type: "selectLine", lineId: "essence" },
        { type: "selectFeatureOption", characteristicId: "vidriado", optionId: "vidrio-dvh" },
      ),
    );

    expect(text).toContain("Personalizaciones a presupuestar:\n  - Doble Vidriado Hermético (DVH)");
  });

  it("omite la sección de comentarios si el cliente no escribió nada", () => {
    expect(buildContactEmail({ ...contact, comments: "" }, quoteAfter()).text).not.toContain("COMENTARIOS");
  });

  it("lista 'ninguno' en vez de dejar la línea en blanco", () => {
    const { text } = buildContactEmail(contact, quoteAfter());

    expect(text).toContain("Personalizaciones a presupuestar:\n  (ninguno)");
  });
});

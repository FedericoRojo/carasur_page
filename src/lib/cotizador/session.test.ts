import { beforeEach, describe, expect, it, vi } from "vitest";

import { seedCatalog } from "@/data/seed";
import { cotizadorReducer, createInitialState, type CotizadorAction } from "./reducer";
import { clearQuoteState, parseStoredQuoteState, readStoredQuoteState, saveQuoteState } from "./session";

/** `sessionStorage` no existe en el entorno de Vitest: se reemplaza por un Map en memoria. */
beforeEach(() => {
  const store = new Map<string, string>();

  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
});

function stateAfter(...actions: CotizadorAction[]) {
  return actions.reduce(
    (current, action) => cotizadorReducer(seedCatalog, current, action),
    createInitialState(seedCatalog),
  );
}

const savedState = stateAfter(
  { type: "selectLine", lineId: "essence" },
  { type: "setArea", area: 70 },
  { type: "toggleExtra", extraId: "deck", checked: true },
  { type: "goToStep", step: 5 },
);

describe("cotización guardada", () => {
  it("vuelve del guardado tal como se armó", () => {
    saveQuoteState(savedState);

    expect(parseStoredQuoteState(readStoredQuoteState())).toEqual(savedState);
  });

  it("no hay nada guardado hasta que se guarde", () => {
    expect(readStoredQuoteState()).toBeNull();
    expect(parseStoredQuoteState(readStoredQuoteState())).toBeNull();
  });

  it("clear deja la página sin cotización", () => {
    saveQuoteState(savedState);
    clearQuoteState();

    expect(readStoredQuoteState()).toBeNull();
  });

  it("descarta un guardado corrupto en vez de romper la página", () => {
    expect(parseStoredQuoteState("{ no soy json")).toBeNull();
    expect(parseStoredQuoteState(JSON.stringify({ step: 1, lineId: 7 }))).toBeNull();
  });
});

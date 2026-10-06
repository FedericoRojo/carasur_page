import { describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { maxBathroomsForArea } from "./bathrooms";
import { BATHROOM_CHARACTERISTIC_ID, BATHROOM_OPTION_IDS } from "./bathrooms";
import { calculateQuote } from "./pricing";
import { cotizadorReducer, createInitialState } from "./reducer";
import { parseCotizadorState } from "./parse-state";

describe("reglas de baños", () => {
  it.each([
    [50, 1],
    [59, 1],
    [60, 2],
    [80, 2],
    [99, 2],
    [100, 3],
    [120, 3],
  ] as const)("para %d m² permite hasta %d baño(s)", (area, expected) => {
    expect(maxBathroomsForArea(area)).toBe(expected);
  });

  it("mantiene la selección válida al reducir la superficie", () => {
    const initial = createInitialState(seedCatalog);
    const threeAt100 = cotizadorReducer(seedCatalog, initial, { type: "setArea", area: 100 });
    const selected = cotizadorReducer(seedCatalog, threeAt100, {
      type: "selectFeatureOption",
      characteristicId: BATHROOM_CHARACTERISTIC_ID,
      optionId: BATHROOM_OPTION_IDS.three,
    });
    const twoAt80 = cotizadorReducer(seedCatalog, selected, { type: "setArea", area: 80 });
    const oneAt50 = cotizadorReducer(seedCatalog, twoAt80, { type: "setArea", area: 50 });

    expect(twoAt80.bathrooms).toBe(2);
    expect(oneAt50.bathrooms).toBe(1);
  });

  it("agrega baños como último subpaso sólo cuando hay más de una opción", () => {
    const initial = createInitialState(seedCatalog);
    const at50 = cotizadorReducer(seedCatalog, initial, { type: "goToStep", step: 3 });
    const at60 = cotizadorReducer(seedCatalog, at50, { type: "setArea", area: 60 });
    const nextAt50 = cotizadorReducer(seedCatalog, at50, { type: "goToNextStep" });

    expect(nextAt50.step).toBe(4);
    expect(at60.step).toBe(3);
    expect(at60.featureIndex).toBe(0);
  });

  it("restaura estados antiguos sin baños como un baño", () => {
    const parsed = parseCotizadorState({ lineId: "premium", area: 100, upgrades: {}, extras: {} });
    expect(parsed?.bathrooms).toBe(1);
  });

  it("incluye baños en la cotización sin modificar el precio", () => {
    const initial = createInitialState(seedCatalog);
    const one = calculateQuote(seedCatalog, initial);
    const three = calculateQuote(seedCatalog, { ...initial, area: 100, bathrooms: 3 });

    expect(three.bathrooms).toBe(3);
    expect(three.total).toBe(150_000);
    expect(one.total).toBe(75_000);
  });
});

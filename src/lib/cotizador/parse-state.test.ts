import { describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { calculateQuote } from "./pricing";
import { cotizadorReducer, createInitialState, type CotizadorAction } from "./reducer";
import { parseCotizadorState } from "./parse-state";
import type { CotizadorState } from "./types";

const state = { step: 5, featureIndex: 0, lineId: "premium", area: 50, upgrades: {}, extras: {} };

function parse(payload: Record<string, unknown>) {
  return parseCotizadorState({ ...state, ...payload });
}

function advance(current: CotizadorState, ...actions: CotizadorAction[]) {
  return actions.reduce((acc, action) => cotizadorReducer(seedCatalog, acc, action), current);
}

describe("parseCotizadorState", () => {
  it("descarta el payload si no trae una línea", () => {
    expect(parseCotizadorState(null)).toBeNull();
    expect(parse({ lineId: undefined })).toBeNull();
  });

  it("cae en el paso 1 cuando el paso no existe", () => {
    expect(parse({ step: 9 })?.step).toBe(1);
    expect(parse({ step: 5 })?.step).toBe(5);
  });

  it("deja los números rotos o fuera de rango en cero", () => {
    expect(parse({ area: -30 })).toMatchObject({ area: 0 });
    expect(parse({ area: 999_999 })).toMatchObject({ area: 10_000 });
    expect(parse({ area: "50" })).toMatchObject({ area: 0 });
  });

  it("se queda solo con las mejoras y extras que tienen la forma esperada", () => {
    expect(parse({ upgrades: { piso: "piso-porcelanato", aberturas: 7 } })).toMatchObject({
      upgrades: { piso: "piso-porcelanato" },
    });
    expect(parse({ extras: { deck: { selected: true, area: 20 }, salamandra: true } })).toMatchObject({
      extras: { deck: { selected: true, area: 20 } },
    });
  });

  it("produce un estado con el que se puede cotizar igual que en el navegador", () => {
    const parsed = parse({ area: 70, extras: { deck: { selected: true, area: 15 } } })!;
    const original = advance(createInitialState(seedCatalog), { type: "setArea", area: 70 }, {
      type: "toggleExtra",
      extraId: "deck",
      checked: true,
    });

    expect(calculateQuote(seedCatalog, parsed).total).toBe(calculateQuote(seedCatalog, original).total);
  });
});

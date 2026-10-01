import { describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { EXTRA_AREA } from "./constants";
import { calculateQuote } from "./pricing";
import { getSidebarTotalText, getSummaryTotalText } from "./quote-texts";
import { cotizadorReducer, createInitialState, type CotizadorAction } from "./reducer";
import { normalizeArea } from "./selectors";
import type { CotizadorState } from "./types";

/** Catálogo con Essence sin precio por m², para cubrir las líneas "a presupuestar". */
const catalogWithUnpricedLine = {
  ...seedCatalog,
  lines: seedCatalog.lines.map((line) => (line.id === "essence" ? { ...line, pricePerDimension: null } : line)),
};

function advance(state: CotizadorState, ...actions: CotizadorAction[]) {
  return actions.reduce((current, action) => cotizadorReducer(seedCatalog, current, action), state);
}

function stateAfter(...actions: CotizadorAction[]) {
  return advance(createInitialState(seedCatalog), ...actions);
}

describe("calculateQuote", () => {
  it("cotiza la línea Premium por m²", () => {
    const quote = calculateQuote(seedCatalog, stateAfter());

    expect(quote.basePrice).toBe(75_000);
    expect(quote.total).toBe(75_000);
    expect(getSidebarTotalText(quote).amount).toBe("$75.000 USD");
  });

  it("cotiza las líneas Essence y Select por m²", () => {
    const essence = calculateQuote(seedCatalog, stateAfter({ type: "selectLine", lineId: "essence" }));
    const select = calculateQuote(seedCatalog, stateAfter({ type: "selectLine", lineId: "select" }));

    expect(essence.basePrice).toBe(52_500);
    expect(select.basePrice).toBe(62_500);
  });

  it("suma extras fijos y por m²", () => {
    const quote = calculateQuote(
      seedCatalog,
      stateAfter(
        { type: "toggleExtra", extraId: "salamandra", checked: true },
        { type: "toggleExtra", extraId: "deck", checked: true },
      ),
    );

    expect(quote.pricedExtras.map((item) => item.subtotal)).toEqual([3_000, 2_250]);
    expect(quote.total).toBe(80_250);
  });

  it("no cobra un extra que la línea ya incluye", () => {
    const quote = calculateQuote(
      seedCatalog,
      stateAfter({ type: "toggleExtra", extraId: "calefaccion", checked: true }),
    );

    expect(quote.includedExtras.map((extra) => extra.id)).toEqual(["calefaccion"]);
    expect(quote.extrasTotal).toBe(0);
  });

  it("deja la línea sin precio como 'a presupuestar'", () => {
    const quote = calculateQuote(catalogWithUnpricedLine, stateAfter({ type: "selectLine", lineId: "essence" }));

    expect(quote.basePrice).toBeNull();
    expect(quote.total).toBeNull();
    expect(getSidebarTotalText(quote).amount).toBe("A presupuestar");
    expect(getSummaryTotalText(quote).amount).toBe("A consultar / A presupuestar");
  });

  it("muestra los extras aparte cuando la línea no tiene precio", () => {
    const quote = calculateQuote(
      catalogWithUnpricedLine,
      stateAfter(
        { type: "selectLine", lineId: "essence" },
        { type: "toggleExtra", extraId: "calefaccion", checked: true },
      ),
    );

    expect(quote.extrasTotal).toBe(8_000);
    expect(getSidebarTotalText(quote).amount).toBe("A consultar + $8.000 USD extras");
  });

  it("lista las mejoras elegidas como pendientes de presupuesto", () => {
    const quote = calculateQuote(
      seedCatalog,
      stateAfter(
        { type: "selectLine", lineId: "essence" },
        { type: "selectFeatureOption", characteristicId: "vidriado", optionId: "vidrio-dvh" },
      ),
    );

    expect(quote.pendingUpgrades.map(({ option }) => option.id)).toEqual(["vidrio-dvh"]);
  });
});

describe("cotizadorReducer", () => {
  it("al cambiar de línea descarta mejoras y extras que la nueva línea incluye", () => {
    const state = stateAfter(
      { type: "selectLine", lineId: "essence" },
      { type: "selectFeatureOption", characteristicId: "piso", optionId: "piso-porcelanato" },
      { type: "toggleExtra", extraId: "calefaccion", checked: true },
      { type: "toggleExtra", extraId: "salamandra", checked: true },
      { type: "selectLine", lineId: "premium" },
    );

    expect(state.upgrades).toEqual({});
    expect(state.extras.calefaccion.selected).toBe(false);
    expect(state.extras.salamandra.selected).toBe(true);
  });

  it("respeta la superficie mínima del módulo y de los extras", () => {
    const state = stateAfter(
      { type: "setArea", area: 10 },
      { type: "setExtraArea", extraId: "deck", area: 0 },
      { type: "setExtraArea", extraId: "deck-pergola", area: 2 },
    );

    expect(state.area).toBe(20);
    expect(state.extras.deck.area).toBe(15);
    expect(state.extras["deck-pergola"].area).toBe(5);
  });

  it("ignora pasos fuera de rango", () => {
    expect(stateAfter({ type: "goToStep", step: 6 }).step).toBe(1);
    expect(stateAfter({ type: "goToStep", step: 5 }).step).toBe(5);
  });

  it("elegir la opción de serie descarta la mejora de esa característica", () => {
    const state = stateAfter(
      { type: "selectLine", lineId: "essence" },
      { type: "selectFeatureOption", characteristicId: "piso", optionId: "piso-porcelanato" },
      { type: "selectFeatureOption", characteristicId: "vidriado", optionId: "vidrio-dvh" },
      { type: "selectFeatureOption", characteristicId: "piso", optionId: "piso-ceramico" },
    );

    expect(state.upgrades).toEqual({ vidriado: "vidrio-dvh" });
  });

  it("restore deja el estado tal como estaba guardado", () => {
    const saved = stateAfter(
      { type: "selectLine", lineId: "essence" },
      { type: "setArea", area: 70 },
      { type: "toggleExtra", extraId: "deck", checked: true },
      { type: "goToStep", step: 5 },
    );

    const restored = cotizadorReducer(seedCatalog, createInitialState(seedCatalog), { type: "restore", state: saved });

    expect(restored).toEqual(saved);
    expect(calculateQuote(seedCatalog, restored).total).toBe(75_750);
  });

  it("restore acota un paso o un índice que quedaron fuera de rango", () => {
    const base = createInitialState(seedCatalog);
    const saved: CotizadorState = { ...base, step: 99 as CotizadorState["step"], featureIndex: 42 };

    expect(cotizadorReducer(seedCatalog, base, { type: "restore", state: saved })).toMatchObject({
      step: 5,
      featureIndex: 0,
    });
  });

  it("restore completa con los valores por defecto lo que el catálogo haya agregado", () => {
    const base = createInitialState(seedCatalog);
    const catalogNuevo = {
      ...seedCatalog,
      extras: [...seedCatalog.extras, { id: "nuevo", title: "Nuevo", description: "", price: 1, priceType: "fixed" as const, active: true }],
    };
    const guardado = { ...base, step: 5 as const } as CotizadorState;
    delete guardado.extras.nuevo;

    const restored = cotizadorReducer(catalogNuevo, base, { type: "restore", state: guardado });

    expect(restored.extras.nuevo).toEqual({ selected: false, area: EXTRA_AREA.initial });
  });
});

describe("navegación de Personalización", () => {
  const atPersonalization = (lineId: string) =>
    stateAfter({ type: "selectLine", lineId }, { type: "goToStep", step: 3 });

  const position = (state: CotizadorState) => ({ step: state.step, featureIndex: state.featureIndex });

  it("recorre una característica por subpaso y después pasa a Extras", () => {
    const next = { type: "goToNextStep" } as const;
    const start = atPersonalization("essence");

    expect(position(start)).toEqual({ step: 3, featureIndex: 0 });
    expect(position(advance(start, next))).toEqual({ step: 3, featureIndex: 1 });
    expect(position(advance(start, next, next))).toEqual({ step: 3, featureIndex: 2 });
    expect(position(advance(start, next, next, next))).toEqual({ step: 4, featureIndex: 0 });
  });

  it("al volver desde Extras cae en la última característica, y desde la primera vuelve a Dimensiones", () => {
    const back = { type: "goToPreviousStep" } as const;
    const fromExtras = advance(atPersonalization("essence"), { type: "goToStep", step: 4 }, back);

    expect(position(fromExtras)).toEqual({ step: 3, featureIndex: 2 });
    expect(position(advance(fromExtras, back, back, back))).toEqual({ step: 2, featureIndex: 0 });
  });

  it("sin características personalizables avanza directo a Extras", () => {
    const state = advance(atPersonalization("premium"), { type: "goToNextStep" });

    expect(position(state)).toEqual({ step: 4, featureIndex: 0 });
  });

  it("entrar por la barra superior o cambiar de línea reinicia en la primera característica", () => {
    const deep = advance(atPersonalization("essence"), { type: "goToFeature", index: 2 });

    expect(deep.featureIndex).toBe(2);
    expect(advance(deep, { type: "goToStep", step: 3 }).featureIndex).toBe(0);
    expect(advance(deep, { type: "selectLine", lineId: "select" }).featureIndex).toBe(0);
  });

  it("limita el salto directo a las características de la línea", () => {
    expect(advance(atPersonalization("select"), { type: "goToFeature", index: 5 }).featureIndex).toBe(0);
  });
});

describe("normalizeArea", () => {
  const config = seedCatalog.surfaceConfig;

  it("deja igual una superficie que ya respeta el incremento", () => {
    expect(normalizeArea(70, config)).toEqual({ area: 70, adjustment: null });
  });

  it("redondea hacia arriba al siguiente paso del incremento", () => {
    expect(normalizeArea(41, config)).toEqual({ area: 50, adjustment: "roundedUp" });
    expect(normalizeArea(49, config)).toEqual({ area: 50, adjustment: "roundedUp" });
  });

  it("lleva al mínimo cualquier superficie menor", () => {
    expect(normalizeArea(5, config)).toEqual({ area: 20, adjustment: "belowMin" });
  });
});

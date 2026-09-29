"use client";

import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";

import { calculateQuote } from "@/lib/cotizador/pricing";
import { cotizadorReducer, createInitialState } from "@/lib/cotizador/reducer";
import type { Catalog, CotizadorState, Id, Quote } from "@/lib/cotizador/types";
import { buildWhatsAppUrl } from "@/lib/cotizador/whatsapp";

interface CotizadorActions {
  selectLine: (lineId: Id) => void;
  setArea: (area: number) => void;
  selectFeatureOption: (characteristicId: Id, optionId: Id) => void;
  toggleExtra: (extraId: Id, checked: boolean) => void;
  setExtraArea: (extraId: Id, area: number) => void;
  goToStep: (step: number) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  goToFeature: (index: number) => void;
  reset: () => void;
  sendWhatsApp: () => void;
}

interface CotizadorContextValue {
  catalog: Catalog;
  state: CotizadorState;
  quote: Quote;
  actions: CotizadorActions;
}

const CotizadorContext = createContext<CotizadorContextValue | null>(null);

export function CotizadorProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const [state, dispatch] = useReducer(
    (current: CotizadorState, action: Parameters<typeof cotizadorReducer>[2]) =>
      cotizadorReducer(catalog, current, action),
    catalog,
    createInitialState,
  );

  const quote = useMemo(() => calculateQuote(catalog, state), [catalog, state]);

  const actions = useMemo<CotizadorActions>(
    () => ({
      selectLine: (lineId) => dispatch({ type: "selectLine", lineId }),
      setArea: (area) => dispatch({ type: "setArea", area }),
      selectFeatureOption: (characteristicId, optionId) =>
        dispatch({ type: "selectFeatureOption", characteristicId, optionId }),
      toggleExtra: (extraId, checked) => dispatch({ type: "toggleExtra", extraId, checked }),
      setExtraArea: (extraId, area) => dispatch({ type: "setExtraArea", extraId, area }),
      goToStep: (step) => dispatch({ type: "goToStep", step }),
      goToNextStep: () => dispatch({ type: "goToNextStep" }),
      goToPreviousStep: () => dispatch({ type: "goToPreviousStep" }),
      goToFeature: (index) => dispatch({ type: "goToFeature", index }),
      reset: () => dispatch({ type: "reset" }),
      sendWhatsApp: () => window.open(buildWhatsAppUrl(quote), "_blank"),
    }),
    [quote],
  );

  return (
    <CotizadorContext.Provider value={{ catalog, state, quote, actions }}>{children}</CotizadorContext.Provider>
  );
}

export function useCotizador(): CotizadorContextValue {
  const context = useContext(CotizadorContext);
  if (!context) throw new Error("useCotizador debe usarse dentro de <CotizadorProvider>");
  return context;
}

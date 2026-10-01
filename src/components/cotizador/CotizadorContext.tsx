"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";

import { calculateQuote } from "@/lib/cotizador/pricing";
import { cotizadorReducer, createInitialState } from "@/lib/cotizador/reducer";
import { clearQuoteState, parseStoredQuoteState, readStoredQuoteState } from "@/lib/cotizador/session";
import type { Catalog, CotizadorState, Id, Quote } from "@/lib/cotizador/types";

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
}

interface CotizadorContextValue {
  catalog: Catalog;
  state: CotizadorState;
  quote: Quote;
  actions: CotizadorActions;
}

const CotizadorContext = createContext<CotizadorContextValue | null>(null);

interface CotizadorProviderProps {
  catalog: Catalog;
  initialLineId?: Id;
  children: ReactNode;
}

export function CotizadorProvider({ catalog, initialLineId, children }: CotizadorProviderProps) {
  const [state, dispatch] = useReducer(
    (current: CotizadorState, action: Parameters<typeof cotizadorReducer>[2]) =>
      cotizadorReducer(catalog, current, action),
    catalog,
    (initialCatalog) => createInitialState(initialCatalog, initialLineId),
  );

  const quote = useMemo(() => calculateQuote(catalog, state), [catalog, state]);

  // Al volver desde `/consulta` la pantalla se monta de cero, así que la cotización se recupera
  // del storage. Tiene que ser después de montar: el HTML del servidor no puede saber qué hay
  // en el navegador del usuario, y leerlo en el primer render rompería la hidratación.
  // Si se llegó eligiendo una línea en la landing es una cotización nueva: lo guardado se
  // descarta para que no pise esa elección.
  useEffect(() => {
    if (initialLineId) {
      clearQuoteState();
      return;
    }
    const stored = parseStoredQuoteState(readStoredQuoteState());
    if (stored) dispatch({ type: "restore", state: stored });
  }, [initialLineId]);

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
    }),
    [],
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
